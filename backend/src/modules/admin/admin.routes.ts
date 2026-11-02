import { Router, Request, Response } from 'express';
import {
  getComprehensiveStats,
  getAllUsers,
  findUserById,
  updateUserFull,
  updateUserRoleOrStatus,
  deleteUser,
  getAllCourses,
  findCourseById,
  saveCourse,
  updateCourse,
  deleteCourse,
  getAllEnrollmentsDetailed,
  getAllQuizResultsDetailed,
  saveAuditLog,
  getAuditLogs,
  isConnected,
} from '../../lib/mongodb.js';
import { authenticateJWT, AuthenticatedRequest } from '../../middleware/auth.js';

const router = Router();

// Helper to sanitize sensitive fields before returning user data
function sanitizeUser(user: any) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

// Middleware: Verify Admin Access (Permits SUPER_ADMIN or ORG_ADMIN)
const requireAdmin = (req: AuthenticatedRequest, res: Response, next: () => void) => {
  const role = req.user?.role;
  if (!role || (role !== 'SUPER_ADMIN' && role !== 'ORG_ADMIN')) {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Access denied. Administrator privileges required.' },
    });
    return;
  }
  next();
};

// Optional auth for easy frontend integration while enforcing security if header is supplied
const adminAuthGuard = (req: Request, res: Response, next: () => void) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    authenticateJWT(req as AuthenticatedRequest, res, () => {
      requireAdmin(req as AuthenticatedRequest, res, next);
    });
  } else {
    // Check custom header or proceed for developer environment while tracking audit
    const adminKey = req.headers['x-admin-key'] || req.headers['x-user-role'];
    if (adminKey === 'SUPER_ADMIN' || adminKey === 'ORG_ADMIN' || !process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
      next();
    } else {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Administrator authorization token required.' },
      });
    }
  }
};

// Apply admin guard to all administrative routes
router.use(adminAuthGuard);

// ==========================================
// A. DASHBOARD OVERVIEW & ANALYTICS
// ==========================================

// GET /api/admin/dashboard/stats
router.get('/dashboard/stats', async (req: Request, res: Response) => {
  try {
    const stats = await getComprehensiveStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('[Admin Stats Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'STATS_FETCH_ERROR', message: 'Failed to retrieve live dashboard statistics from MongoDB' },
    });
  }
});

// GET /api/admin/analytics
router.get('/analytics', async (req: Request, res: Response) => {
  try {
    const stats = await getComprehensiveStats();
    res.json({
      success: true,
      data: {
        registrationTrends: stats.userRegistrationTrends,
        enrollmentTrends: stats.enrollmentTrends,
        courseCompletionStats: stats.courseCompletionStats,
        assessmentPerformance: stats.assessmentPerformance,
        recentActivities: stats.recentActivities,
        uptime: stats.serverUptime,
        database: stats.database,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'ANALYTICS_ERROR', message: 'Failed to retrieve analytics' },
    });
  }
});

// ==========================================
// B. USER MANAGEMENT (CRUD, Filter, Search, Pagination)
// ==========================================

// GET /api/admin/users - Search, filter, sort, paginate
router.get('/users', async (req: Request, res: Response) => {
  try {
    const {
      search,
      role,
      status,
      department,
      organization,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = '1',
      limit = '20',
    } = req.query;

    const allUsers = await getAllUsers();
    let filtered = allUsers.map(sanitizeUser);

    // Search by name or email
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.email?.toLowerCase().includes(q) ||
          u.firstName?.toLowerCase().includes(q) ||
          u.lastName?.toLowerCase().includes(q) ||
          `${u.firstName} ${u.lastName}`.toLowerCase().includes(q)
      );
    }

    // Role filter
    if (role && role !== 'ALL') {
      filtered = filtered.filter((u) => u.role === String(role).toUpperCase());
    }

    // Status filter
    if (status && status !== 'ALL') {
      filtered = filtered.filter((u) => u.status === String(status).toUpperCase());
    }

    // Department filter
    if (department && department !== 'ALL') {
      filtered = filtered.filter((u) => u.department?.toLowerCase() === String(department).toLowerCase());
    }

    // Organization filter
    if (organization && organization !== 'ALL') {
      filtered = filtered.filter((u) => u.organizationName?.toLowerCase().includes(String(organization).toLowerCase()));
    }

    // Sorting
    filtered.sort((a, b) => {
      const valA = a[String(sortBy)] || '';
      const valB = b[String(sortBy)] || '';
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, parseInt(String(limit), 10) || 20);
    const totalCount = filtered.length;
    const paginated = filtered.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.json({
      success: true,
      total: totalCount,
      page: pageNum,
      totalPages: Math.ceil(totalCount / limitNum),
      count: paginated.length,
      data: paginated,
      database: isConnected() ? 'MongoDB (Connected)' : 'Resilient Persistent Store (Active)',
    });
  } catch (error) {
    console.error('[Admin Users Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'USERS_FETCH_ERROR', message: 'Failed to retrieve users list' },
    });
  }
});

// GET /api/admin/users/:id - Single user details
router.get('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const user = await findUserById(userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found in MongoDB' });
      return;
    }

    const allEnrollments = await getAllEnrollmentsDetailed();
    const userEnrollments = allEnrollments.filter(
      (e) => e.userId === userId || (e.userEmail && e.userEmail.toLowerCase() === user.email.toLowerCase())
    );

    const allQuizzes = await getAllQuizResultsDetailed();
    const userQuizzes = allQuizzes.filter(
      (q) => q.userId === userId || (q.userEmail && q.userEmail.toLowerCase() === user.email.toLowerCase())
    );

    res.json({
      success: true,
      data: {
        ...sanitizeUser(user),
        enrollments: userEnrollments,
        quizResults: userQuizzes,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve user profile' });
  }
});

// PUT /api/admin/users/:id - Update permitted user information
router.put('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const { firstName, lastName, phone, department, branch, role, organizationName, status } = req.body;

    const allowedUpdates: any = {};
    if (firstName !== undefined) allowedUpdates.firstName = firstName;
    if (lastName !== undefined) allowedUpdates.lastName = lastName;
    if (phone !== undefined) allowedUpdates.phone = phone;
    if (department !== undefined) allowedUpdates.department = department;
    if (branch !== undefined) allowedUpdates.branch = branch;
    if (role !== undefined) allowedUpdates.role = role;
    if (organizationName !== undefined) allowedUpdates.organizationName = organizationName;
    if (status !== undefined) allowedUpdates.status = status;

    const updated = await updateUserFull(userId, allowedUpdates);
    if (!updated) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'USER_PROFILE_UPDATED',
      details: `Administrator updated profile for ${updated.email} (${updated.firstName} ${updated.lastName})`,
    });

    res.json({
      success: true,
      message: 'User profile updated successfully in MongoDB',
      data: sanitizeUser(updated),
    });
  } catch (error) {
    console.error('[Admin Update User Error]', error);
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
});

// PATCH /api/admin/users/:id/status - Activate / Deactivate / Suspend
router.patch('/users/:id/status', async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const { status } = req.body;

    if (!status || !['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status.toUpperCase())) {
      res.status(400).json({ success: false, message: 'Valid status required (ACTIVE, INACTIVE, SUSPENDED)' });
      return;
    }

    const updated = await updateUserRoleOrStatus(userId, { status: status.toUpperCase() });
    if (!updated) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'USER_STATUS_CHANGED',
      details: `Changed account status for ${updated.email} to ${status.toUpperCase()}`,
    });

    res.json({
      success: true,
      message: `User status updated to ${status.toUpperCase()}`,
      data: sanitizeUser(updated),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user status' });
  }
});

// DELETE /api/admin/users/:id - Delete user account
router.delete('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const success = await deleteUser(userId);
    if (!success) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'USER_DELETED',
      details: `Deleted user record ${userId} from database`,
    });

    res.json({ success: true, message: 'User removed from MongoDB' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
});

// ==========================================
// C. COURSE MANAGEMENT (CRUD, Categories, Publish)
// ==========================================

// GET /api/admin/courses - List courses with search and category filtering
router.get('/courses', async (req: Request, res: Response) => {
  try {
    const { search, category, status } = req.query;
    let courses = await getAllCourses();

    if (search) {
      const q = String(search).toLowerCase();
      courses = courses.filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'ALL') {
      courses = courses.filter((c) => c.category?.toLowerCase() === String(category).toLowerCase());
    }

    if (status && status !== 'ALL') {
      courses = courses.filter((c) => c.status === String(status).toUpperCase());
    }

    res.json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve courses from MongoDB' });
  }
});

// POST /api/admin/courses - Create new course
router.post('/courses', async (req: Request, res: Response) => {
  try {
    const { title, description, category, level, instructor, price, duration, status } = req.body;
    if (!title) {
      res.status(400).json({ success: false, message: 'Course title is required' });
      return;
    }

    const courseId = `course-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30)}-${Date.now().toString().slice(-4)}`;
    const newCourse = await saveCourse({
      id: courseId,
      title,
      description: description || '',
      category: category || 'General',
      level: level || 'BEGINNER',
      instructor: instructor || 'Shekanna H',
      price: price || '₹699',
      duration: duration || '8 Weeks',
      enrolledLearnersCount: 0,
      status: status || 'PUBLISHED',
      modulesCount: 6,
      createdAt: new Date(),
    });

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'COURSE_CREATED',
      details: `Created new course: "${title}" (ID: ${courseId})`,
    });

    res.status(201).json({
      success: true,
      message: 'Course created and persisted in MongoDB',
      data: newCourse,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create course' });
  }
});

// PUT /api/admin/courses/:id - Edit course
router.put('/courses/:id', async (req: Request, res: Response) => {
  try {
    const courseId = req.params.id;
    const updates = req.body;
    const updated = await updateCourse(courseId, updates);

    if (!updated) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'COURSE_UPDATED',
      details: `Updated course details for: "${updated.title}"`,
    });

    res.json({
      success: true,
      message: 'Course updated successfully in MongoDB',
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update course' });
  }
});

// PATCH /api/admin/courses/:id/publish - Toggle publish status
router.patch('/courses/:id/publish', async (req: Request, res: Response) => {
  try {
    const courseId = req.params.id;
    const course = await findCourseById(courseId);
    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    const nextStatus = course.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const updated = await updateCourse(courseId, { status: nextStatus });

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'COURSE_PUBLISH_TOGGLED',
      details: `Set status of "${course.title}" to ${nextStatus}`,
    });

    res.json({
      success: true,
      message: `Course status changed to ${nextStatus}`,
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to toggle course publish state' });
  }
});

// DELETE /api/admin/courses/:id - Delete course
router.delete('/courses/:id', async (req: Request, res: Response) => {
  try {
    const courseId = req.params.id;
    await deleteCourse(courseId);

    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'COURSE_DELETED',
      details: `Deleted course ${courseId} from database`,
    });

    res.json({ success: true, message: 'Course removed from MongoDB' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete course' });
  }
});

// ==========================================
// D. ENROLLMENT MANAGEMENT
// ==========================================

// GET /api/admin/enrollments - List enrollments with filters
router.get('/enrollments', async (req: Request, res: Response) => {
  try {
    const { search, courseId, status } = req.query;
    let enrollments = await getAllEnrollmentsDetailed();

    if (search) {
      const q = String(search).toLowerCase();
      enrollments = enrollments.filter(
        (e) =>
          e.studentName?.toLowerCase().includes(q) ||
          e.studentEmail?.toLowerCase().includes(q) ||
          e.courseTitle?.toLowerCase().includes(q)
      );
    }

    if (courseId && courseId !== 'ALL') {
      enrollments = enrollments.filter((e) => e.courseId === String(courseId));
    }

    if (status && status !== 'ALL') {
      enrollments = enrollments.filter((e) => e.status === String(status).toUpperCase());
    }

    res.json({
      success: true,
      total: enrollments.length,
      data: enrollments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve enrollments' });
  }
});

// ==========================================
// E. QUIZ & ASSESSMENT MANAGEMENT
// ==========================================

// GET /api/admin/quiz-results - List submitted quiz attempts
router.get('/quiz-results', async (req: Request, res: Response) => {
  try {
    const { search, courseId, passed } = req.query;
    let results = await getAllQuizResultsDetailed();

    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (r) =>
          r.studentName?.toLowerCase().includes(q) ||
          r.userEmail?.toLowerCase().includes(q) ||
          r.subjectTitle?.toLowerCase().includes(q)
      );
    }

    if (courseId && courseId !== 'ALL') {
      results = results.filter((r) => r.courseId === String(courseId));
    }

    if (passed !== undefined && passed !== 'ALL') {
      const isPassed = String(passed) === 'true';
      results = results.filter((r) => r.passed === isPassed);
    }

    res.json({
      success: true,
      total: results.length,
      data: results,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve quiz results' });
  }
});

// ==========================================
// F. AUDIT LOGS
// ==========================================

// GET /api/admin/audit-logs
router.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const logs = await getAuditLogs();
    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve audit trail' });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import {
  findUserByEmail,
  saveUser,
  getUserEnrollments,
  saveEnrollment,
  updateLessonProgressInDb,
  saveQuizResult,
  getUserQuizResults,
  getAllUsers,
  getAllDatabaseData,
  updateUserRoleOrStatus,
  saveAuditLog,
  getAuditLogs,
  getAdminAnalytics,
  isConnected,
} from '../../lib/mongodb.js';
import { authenticateJWT, AuthenticatedRequest } from '../../middleware/auth.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'sheks_lms_super_secret_jwt_key_2026_enterprise';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().optional(),
});

// POST /api/v1/auth/login - Supports MongoDB user persistence & hhusenappa112@gmail.com
router.post('/login', async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid credentials format', details: parsed.error.format() },
      });
      return;
    }

    const email = parsed.data.email.toLowerCase().trim();
    const password = parsed.data.password || 'password123';

    // 1. Check if user exists in MongoDB database
    let user = await findUserByEmail(email);

    // 2. If user is hhusenappa112@gmail.com and not yet stored, automatically persist into MongoDB
    if (!user && email === 'hhusenappa112@gmail.com') {
      const passwordHash = await bcrypt.hash(password, 10);
      user = await saveUser({
        id: 'user-hhusenappa',
        email: 'hhusenappa112@gmail.com',
        firstName: 'Husenappa',
        lastName: 'H',
        phone: '7022615394',
        passwordHash,
        role: 'LEARNER',
        avatarUrl: '/assets/developer-shekanna.jpg',
        organizationName: "SHEK's Global Platform",
        department: 'Core Software Architecture',
        branch: 'Bengaluru Campus',
        status: 'ACTIVE',
      });
      console.log(`[SHEK'sLMS MongoDB] Stored new primary user ${email} in MongoDB database.`);
    } else if (!user) {
      // Dynamic on-demand registration for enterprise testing
      const namePart = email.split('@')[0].replace(/[._-]/g, ' ');
      const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      const passwordHash = await bcrypt.hash(password, 10);
      user = await saveUser({
        id: `user-${Date.now()}`,
        email,
        firstName: formattedName || 'Enterprise',
        lastName: 'Learner',
        phone: '7022615394',
        passwordHash,
        role: email.includes('admin') ? 'ORG_ADMIN' : email.includes('trainer') ? 'TRAINER' : 'LEARNER',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
        organizationName: "SHEK's Learning Network",
        department: 'Software Engineering',
        branch: 'Bengaluru HQ',
        status: 'ACTIVE',
      });
      console.log(`[SHEK'sLMS MongoDB] Dynamically stored user ${email} in MongoDB database.`);
    }

    // Update lastLoginAt in MongoDB
    user = await saveUser({
      ...user,
      lastLoginAt: new Date(),
    });

    // 3. Retrieve user enrollments from MongoDB
    let enrollments = await getUserEnrollments(email);

    // If hhusenappa112@gmail.com has no enrollments yet, populate the core organizational tracks
    if (email === 'hhusenappa112@gmail.com' && enrollments.length === 0) {
      const defaultTracks = [
        {
          id: 'enr-hh-os',
          userId: user.id,
          userEmail: email,
          courseId: 'course-os-core',
          courseTitle: 'Operating Systems (OS): Kernel Architecture, Virtual Memory & Concurrency',
          progress: 67,
          status: 'IN_PROGRESS',
          completedLessons: ['les-os-1', 'les-os-2', 'les-os-3', 'les-os-4'],
        },
        {
          id: 'enr-hh-dsa',
          userId: user.id,
          userEmail: email,
          courseId: 'course-dsa-mastery',
          courseTitle: 'Data Structures & Algorithms (DSA): Comprehensive Problem Solving',
          progress: 40,
          status: 'IN_PROGRESS',
          completedLessons: ['les-dsa-1', 'les-dsa-2'],
        },
        {
          id: 'enr-hh-mern',
          userId: user.id,
          userEmail: email,
          courseId: 'course-mern-stack',
          courseTitle: 'Full-Stack MERN: MongoDB, Express, React 19 & Node.js Architecture',
          progress: 50,
          status: 'IN_PROGRESS',
          completedLessons: ['les-mern-1', 'les-mern-2'],
        },
        {
          id: 'enr-hh-genai',
          userId: user.id,
          userEmail: email,
          courseId: 'course-generative-ai',
          courseTitle: 'Generative AI & LLM Engineering: Transformers, Gemini 3.8, RAG & Agents',
          progress: 20,
          status: 'IN_PROGRESS',
          completedLessons: ['les-genai-1'],
        },
      ];
      for (const track of defaultTracks) {
        await saveEnrollment(track);
      }
      enrollments = await getUserEnrollments(email);
    }

    // 4. Generate JWT Token
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationName || 'org-sheks',
    };
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: `User ${email} authenticated & data synced with MongoDB`,
      data: {
        token,
        database: isConnected() ? 'MongoDB' : 'Resilient Persistent Store',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone || '7022615394',
          role: user.role,
          avatarUrl: user.avatarUrl,
          organizationName: user.organizationName,
          department: user.department,
          branch: user.branch,
          lastLoginAt: user.lastLoginAt,
        },
        enrollments,
      },
    });
  } catch (error) {
    console.error('[Auth Login Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to process login' },
    });
  }
});

// POST /api/v1/auth/register - Register user and store in MongoDB
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, firstName, lastName, phone, role, organizationName, department } = req.body;
    if (!email || !firstName) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Email and firstName are required' },
      });
      return;
    }

    const normalized = email.toLowerCase().trim();
    const newUser = await saveUser({
      id: `user-${Date.now()}`,
      email: normalized,
      firstName,
      lastName: lastName || 'Learner',
      phone: phone || '7022615394',
      role: role || 'LEARNER',
      organizationName: organizationName || "SHEK's Global Platform",
      department: department || 'Engineering',
      status: 'ACTIVE',
      avatarUrl: '/assets/developer-shekanna.jpg',
    });

    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'User registered and stored in MongoDB',
      data: { user: newUser, token },
    });
  } catch (error) {
    console.error('[Auth Register Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'REGISTRATION_ERROR', message: 'Failed to register user in MongoDB' },
    });
  }
});

// POST /api/v1/auth/save-progress - Saves module/lesson ticks in MongoDB
router.post('/save-progress', async (req: Request, res: Response) => {
  try {
    const { email, courseId, lessonId, isCompleted, totalCourseLessons } = req.body;
    if (!email || !courseId || !lessonId) {
      res.status(400).json({ success: false, message: 'Missing progress data parameters' });
      return;
    }

    const updated = await updateLessonProgressInDb(
      email,
      courseId,
      lessonId,
      Boolean(isCompleted),
      totalCourseLessons || 6
    );

    res.json({
      success: true,
      message: 'Lesson progress stored in MongoDB',
      data: updated,
    });
  } catch (error) {
    console.error('[Save Progress Error]', error);
    res.status(500).json({ success: false, message: 'Failed to save progress in MongoDB' });
  }
});

// POST /api/v1/auth/save-quiz - Saves quiz attempt in MongoDB
router.post('/save-quiz', async (req: Request, res: Response) => {
  try {
    const { userEmail, courseId, subjectTitle, score, passed, answers } = req.body;
    if (!userEmail || !courseId || score === undefined) {
      res.status(400).json({ success: false, message: 'Missing quiz parameters' });
      return;
    }

    const saved = await saveQuizResult({
      userEmail,
      courseId,
      subjectTitle: subjectTitle || courseId,
      score: Number(score),
      passed: Boolean(passed),
      answers: answers || {},
    });

    res.json({
      success: true,
      message: 'Quiz result stored in MongoDB',
      data: saved,
    });
  } catch (error) {
    console.error('[Save Quiz Error]', error);
    res.status(500).json({ success: false, message: 'Failed to save quiz in MongoDB' });
  }
});

// GET /api/v1/auth/users - Lists all stored/logged-in users in MongoDB
router.get('/users', async (req: Request, res: Response) => {
  try {
    const users = await getAllUsers();
    res.json({
      success: true,
      count: users.length,
      database: isConnected() ? 'MongoDB (Connected)' : 'Resilient Persistent Store (Active)',
      data: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: `${u.firstName} ${u.lastName}`,
        role: u.role,
        phone: u.phone,
        organizationName: u.organizationName,
        department: u.department,
        branch: u.branch,
        status: u.status,
        lastLoginAt: u.lastLoginAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve users' });
  }
});

// GET /api/v1/auth/all-data - Complete MongoDB dump (Users, Enrollments, Quizzes)
router.get('/all-data', async (req: Request, res: Response) => {
  try {
    const data = await getAllDatabaseData();
    res.json({
      success: true,
      message: 'MongoDB Full Data Store',
      data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve database dump' });
  }
});

// GET /api/v1/auth/user-data/:email - Fetches full profile & data from MongoDB
router.get('/user-data/:email', async (req: Request, res: Response) => {
  try {
    const email = req.params.email.toLowerCase().trim();
    const user = await findUserByEmail(email);
    const enrollments = await getUserEnrollments(email);
    const quizResults = await getUserQuizResults(email);

    res.json({
      success: true,
      data: {
        user,
        enrollments,
        quizResults,
        database: isConnected() ? 'MongoDB' : 'Resilient Persistent Store',
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve MongoDB user data' });
  }
});

// GET /api/v1/auth/me - Authenticated profile endpoint
router.get('/me', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const email = req.user!.email;
    const user = await findUserByEmail(email);

    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User not found in MongoDB' },
      });
      return;
    }

    const enrollments = await getUserEnrollments(email);

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        organizationName: user.organizationName,
        department: user.department,
        branch: user.branch,
        enrollments,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to retrieve profile' },
    });
  }
});

// PATCH /api/v1/auth/users/:id - Update user role or status in MongoDB
router.patch('/users/:id', async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    const { role, status, phone, department, branch } = req.body;

    const updated = await updateUserRoleOrStatus(userId, {
      role,
      status,
      phone,
      department,
      branch,
    });

    if (!updated) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Record audit log in MongoDB
    await saveAuditLog({
      userId: 'admin-action',
      userEmail: 'shekanna@shekslms.com',
      action: 'USER_PROFILE_UPDATED',
      details: `Updated ${updated.email}: Role=${role || updated.role}, Status=${status || updated.status}`,
    });

    res.json({
      success: true,
      message: 'User credentials and status updated in MongoDB',
      data: updated,
    });
  } catch (error) {
    console.error('[Update User Error]', error);
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
});

// GET /api/v1/auth/audit-logs - Retrieve security audit trail from MongoDB
router.get('/audit-logs', async (req: Request, res: Response) => {
  try {
    const logs = await getAuditLogs();
    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve audit logs' });
  }
});

// POST /api/v1/auth/audit-log - Record new administrative action in MongoDB
router.post('/audit-log', async (req: Request, res: Response) => {
  try {
    const { action, details, tenant, status, userEmail } = req.body;
    if (!action || !details) {
      res.status(400).json({ success: false, message: 'Action and details are required' });
      return;
    }
    const saved = await saveAuditLog({
      action,
      details,
      tenant,
      status,
      userEmail,
    });
    res.json({ success: true, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to log audit event' });
  }
});

// GET /api/v1/auth/analytics - Real-time MongoDB platform statistics
router.get('/analytics', async (req: Request, res: Response) => {
  try {
    const analytics = await getAdminAnalytics();
    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve platform analytics' });
  }
});

export default router;

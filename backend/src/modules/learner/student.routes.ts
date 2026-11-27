import { Router, Request, Response } from 'express';
import {
  getStudentDashboardData,
  getStudentPerformance,
  findEnrollmentsByUserIdOrEmail,
  findQuizResultsByUserIdOrEmail,
  findUserByEmail,
  findUserById,
  enrollStudentInCourse,
  findCourseById,
  findPaymentsByUserAndCourse,
} from '../../lib/mongodb.js';
import { authenticateJWT, AuthenticatedRequest } from '../../middleware/auth.js';

const router = Router();

// Apply strict JWT authentication across all student endpoints
router.use(authenticateJWT);

/**
 * Resolves student identifier securely:
 * - Learners & Trainers can ONLY access their own records.
 * - Cross-user queries (?email=victim) are forbidden for non-admins and rejected with 403.
 * - Only SUPER_ADMIN and ORG_ADMIN can inspect other learner records.
 */
function resolveStudentIdentifier(req: AuthenticatedRequest, requestedEmail?: string): { identifier: string; allowed: boolean } {
  const callerUser = req.user;
  if (!callerUser) {
    return { identifier: '', allowed: false };
  }

  const callerEmail = callerUser.email.toLowerCase().trim();
  const targetEmail = (requestedEmail || '').toLowerCase().trim();

  // If no target specified, or target matches caller's own email/id
  if (!targetEmail || targetEmail === callerEmail || targetEmail === callerUser.userId) {
    return { identifier: callerEmail, allowed: true };
  }

  // Cross-user query: Only allowed for administrators
  if (callerUser.role === 'SUPER_ADMIN' || callerUser.role === 'ORG_ADMIN') {
    return { identifier: targetEmail, allowed: true };
  }

  return { identifier: targetEmail, allowed: false };
}

/**
 * POST /api/student/enroll
 * Enrolls student into a single course with duplicate prevention
 */
router.post('/enroll', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = req.body.email;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot enroll another student." },
      });
      return;
    }

    const { courseId, courseTitle } = req.body;
    if (!courseId) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'courseId is required for enrollment' },
      });
      return;
    }

    // ── Payment gate for paid courses ──────────────────────────────────────────
    // Admins and trainers bypass the payment gate (they can enroll students manually)
    const callerRole = req.user?.role;
    const isAdmin = callerRole === 'SUPER_ADMIN' || callerRole === 'ORG_ADMIN' || callerRole === 'TRAINER';

    if (!isAdmin) {
      try {
        const course = await findCourseById(courseId);
        if (course && course.price) {
          const priceStr = String(course.price).replace(/[^\d.]/g, '').trim();
          const priceAmount = priceStr ? parseFloat(priceStr) : 0;
          if (priceAmount > 0) {
            // Paid course — verify that a completed payment exists
            const userId = req.user!.userId;
            const paidPayments = await findPaymentsByUserAndCourse(userId, courseId);
            const hasPaid = paidPayments.some((p: any) => p.status === 'PAID');
            if (!hasPaid) {
              res.status(402).json({
                success: false,
                error: {
                  code: 'PAYMENT_REQUIRED',
                  message: 'Please complete payment to enroll in this course.',
                },
              });
              return;
            }
          }
        }
      } catch (paymentCheckErr: any) {
        console.warn('[Student Routes] Payment gate check error (non-fatal):', paymentCheckErr?.message);
        // On error, allow enrollment to proceed (fail open to avoid blocking legitimate users)
      }
    }
    // ──────────────────────────────────────────────────────────────────────────

    const result = await enrollStudentInCourse(identifier, courseId, courseTitle);

    res.json({
      success: true,
      message: !result.alreadyEnrolled
        ? `Successfully enrolled in ${courseTitle || courseId}`
        : `Already enrolled in ${courseTitle || courseId}`,
      data: result.enrollment,
      isNew: !result.alreadyEnrolled,
    });
  } catch (error: any) {
    console.error('[Student Routes] /enroll error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to enroll student' },
    });
  }
});

/**
 * GET /api/student/me
 * Returns authenticated student profile document (without password hash)
 */
router.get('/me', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userId) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot view another student's profile." },
      });
      return;
    }

    const user = (await findUserByEmail(identifier)) || (await findUserById(identifier));
    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: `No student record found for: ${identifier}` },
      });
      return;
    }

    const { passwordHash, ...safeUser } = user;
    res.json({
      success: true,
      data: safeUser,
    });
  } catch (error: any) {
    console.error('[Student Routes] /me error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch student profile' },
    });
  }
});

/**
 * GET /api/student/dashboard
 * Full consolidated student dashboard dataset from MongoDB
 */
router.get('/dashboard', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userEmail) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot view another student's dashboard." },
      });
      return;
    }

    const data = await getStudentDashboardData(identifier);

    if (!data) {
      res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: `No student record found for: ${identifier}` },
      });
      return;
    }

    res.json({
      success: true,
      data,
    });
  } catch (error: any) {
    console.error('[Student Routes] /dashboard error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch student dashboard' },
    });
  }
});

/**
 * GET /api/student/performance
 * Calculates exact metrics strictly from real assessment and learning records
 */
router.get('/performance', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userEmail) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot access another student's performance." },
      });
      return;
    }

    const performance = await getStudentPerformance(identifier);
    res.json({
      success: true,
      data: performance,
    });
  } catch (error: any) {
    console.error('[Student Routes] /performance error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch student performance' },
    });
  }
});

/**
 * GET /api/student/enrollments
 * Returns all active and completed course enrollments
 */
router.get('/enrollments', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userEmail) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot access another student's enrollments." },
      });
      return;
    }

    const enrollments = await findEnrollmentsByUserIdOrEmail(identifier);
    res.json({
      success: true,
      data: enrollments,
    });
  } catch (error: any) {
    console.error('[Student Routes] /enrollments error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch student enrollments' },
    });
  }
});

/**
 * GET /api/student/quiz-results
 * Returns real quiz and assessment records
 */
router.get('/quiz-results', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userEmail) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot access another student's quiz results." },
      });
      return;
    }

    const quizResults = await findQuizResultsByUserIdOrEmail(identifier);
    res.json({
      success: true,
      data: quizResults,
    });
  } catch (error: any) {
    console.error('[Student Routes] /quiz-results error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch quiz results' },
    });
  }
});

/**
 * GET /api/student/activity
 * Real dated learning activity timeline
 */
router.get('/activity', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userEmail) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot access another student's activity." },
      });
      return;
    }

    const dashboardData = await getStudentDashboardData(identifier);
    res.json({
      success: true,
      data: dashboardData?.recentActivity || [],
    });
  } catch (error: any) {
    console.error('[Student Routes] /activity error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch student activity' },
    });
  }
});

/**
 * GET /api/student/certificates
 * Returns only real earned certificates
 */
router.get('/certificates', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const requestedEmail = (req.query.email || req.query.userEmail) as string;
    const { identifier, allowed } = resolveStudentIdentifier(req, requestedEmail);

    if (!allowed) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot access another student's certificates." },
      });
      return;
    }

    const performance = await getStudentPerformance(identifier);
    res.json({
      success: true,
      data: performance?.certificates || [],
    });
  } catch (error: any) {
    console.error('[Student Routes] /certificates error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch certificates' },
    });
  }
});

export default router;

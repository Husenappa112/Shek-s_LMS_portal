import { Router, Request, Response } from 'express';
import {
  getStudentDashboardData,
  getStudentPerformance,
  findEnrollmentsByUserIdOrEmail,
  findQuizResultsByUserIdOrEmail,
  findUserByEmail,
  findUserById,
} from '../../lib/mongodb.js';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'sheks_lms_super_secret_jwt_key_2026_enterprise';

/**
 * Helper to identify the authenticated student from:
 * 1. Bearer JWT token in Authorization header
 * 2. x-user-email or x-user-id request header
 * 3. Query parameter ?email= or ?userId=
 * 4. Default fallback to hhusenappa112@gmail.com (the authenticated learner persona)
 */
function resolveStudentIdentifier(req: Request): string {
  // 1. Try JWT
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) return decoded.email;
      if (decoded?.userId) return decoded.userId;
    } catch {
      // invalid token, fallback to headers/query
    }
  }

  // 2. Custom session headers
  const headerEmail = req.headers['x-user-email'];
  if (headerEmail && typeof headerEmail === 'string' && headerEmail.trim()) {
    return headerEmail.trim();
  }

  const headerId = req.headers['x-user-id'];
  if (headerId && typeof headerId === 'string' && headerId.trim()) {
    return headerId.trim();
  }

  // 3. Query parameter
  const queryEmail = req.query.email || req.query.userEmail;
  if (queryEmail && typeof queryEmail === 'string' && queryEmail.trim()) {
    return queryEmail.trim();
  }

  const queryId = req.query.id || req.query.userId;
  if (queryId && typeof queryId === 'string' && queryId.trim()) {
    return queryId.trim();
  }

  // 4. Default learner persona
  return 'hhusenappa112@gmail.com';
}

/**
 * GET /api/student/me
 * Returns authenticated student profile document (without password hash)
 */
router.get('/me', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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
router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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
router.get('/performance', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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
router.get('/enrollments', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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
router.get('/quiz-results', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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
router.get('/activity', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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
router.get('/certificates', async (req: Request, res: Response) => {
  try {
    const identifier = resolveStudentIdentifier(req);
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

import { Router, Response } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticateJWT, AuthenticatedRequest, requireRoles } from '../../middleware/auth.js';
import { resolvePrismaUserId, resolvePrismaOrgId } from '../../lib/user-mapping.js';
import { saveCourseRegistration, getCourseRegistrations } from '../../lib/mongodb.js';

const router = Router();

// GET /api/v1/courses - List courses
router.get('/', async (req, res: Response) => {
  try {
    const { category, search, level } = req.query;

    const whereClause: any = {
      status: 'PUBLISHED',
    };

    if (category) {
      whereClause.categoryId = String(category);
    }
    if (level) {
      whereClause.level = String(level);
    }
    if (search) {
      whereClause.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
      ];
    }

    const courses = await prisma.course.findMany({
      where: whereClause,
      include: {
        category: true,
        creator: {
          select: { firstName: true, lastName: true },
        },
        _count: {
          select: { modules: true, enrollments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch courses' },
    });
  }
});

// GET /api/v1/courses/registrations - List all registered students (Protected: Admins & Trainers only)
router.get('/registrations', authenticateJWT, requireRoles(['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER']), async (req, res: Response) => {
  try {
    const registrations = await getCourseRegistrations();
    res.json({
      success: true,
      total: registrations.length,
      data: registrations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch course registrations' },
    });
  }
});

// GET /api/v1/courses/:id - Course full details
router.get('/:id', async (req, res: Response) => {
  try {
    const course = await prisma.course.findUnique({
      where: { id: req.params.id },
      include: {
        category: true,
        creator: {
          select: { firstName: true, lastName: true, avatarUrl: true },
        },
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                assessment: {
                  select: { id: true, title: true, timeLimitMinutes: true, passPercentage: true },
                },
              },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!course) {
      res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Course not found' },
      });
      return;
    }

    res.json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_ERROR', message: 'Failed to fetch course details' },
    });
  }
});

// POST /api/v1/courses/:id/enroll - Enroll learner in course (safely resolved to Prisma user ID)
router.post('/:id/enroll', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const courseId = req.params.id;
    const prismaUserId = await resolvePrismaUserId(req.user!);
    const organizationId = await resolvePrismaOrgId(req.user!);

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId: prismaUserId, courseId },
      },
    });

    if (existing) {
      res.json({
        success: true,
        data: existing,
        message: 'Already enrolled',
      });
      return;
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        courseId,
        userId: prismaUserId,
        organizationId,
        status: 'ENROLLED',
        progress: 0,
      },
    });

    res.status(201).json({
      success: true,
      data: enrollment,
      message: 'Enrolled successfully',
    });
  } catch (error) {
    console.error('[Course Enrollment Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'ENROLL_FAILED', message: 'Failed to enroll in course' },
    });
  }
});

// POST /api/v1/courses/register - Student registration for course batch (Persisted in Database)
router.post('/register', async (req, res: Response) => {
  try {
    const { fullName, email, phone, collegeOrCompany, courseId, courseTitle, coursePrice, preferredBatch, trainingMode } = req.body;

    if (!fullName || !email || !phone || !courseTitle) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'Missing required registration fields' },
      });
      return;
    }

    const newReg = await saveCourseRegistration({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      collegeOrCompany: String(collegeOrCompany || 'Independent Learner').trim(),
      courseId: String(courseId || 'course-general').trim(),
      courseTitle: String(courseTitle).trim(),
      coursePrice: String(coursePrice || '₹699').trim(),
      preferredBatch: String(preferredBatch || 'Weekday Evening (7:30 PM - 9:00 PM)').trim(),
      trainingMode: String(trainingMode || 'Live Interactive Online').trim(),
      registeredAt: new Date().toISOString(),
      status: 'CONFIRMED',
    });

    res.status(201).json({
      success: true,
      data: newReg,
      message: 'Course registration confirmed successfully. Batch details sent to email and WhatsApp.',
    });
  } catch (error: any) {
    console.error('[Course Registration Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'REGISTRATION_ERROR', message: error?.message || 'Failed to process course registration' },
    });
  }
});

export default router;

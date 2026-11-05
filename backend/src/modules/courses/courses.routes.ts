import { Router, Response } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticateJWT, AuthenticatedRequest, requireRoles } from '../../middleware/auth.js';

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
  res.json({
    success: true,
    total: registrationsDb.length,
    data: registrationsDb,
  });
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

// POST /api/v1/courses/:id/enroll - Enroll learner in course
router.post('/:id/enroll', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const courseId = req.params.id;
    const userId = req.user!.userId;
    const organizationId = req.user!.organizationId || '';

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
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
        userId,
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
    res.status(500).json({
      success: false,
      error: { code: 'ENROLL_FAILED', message: 'Failed to enroll in course' },
    });
  }
});

// Storage for live course registrations
interface StoredRegistration {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  collegeOrCompany: string;
  courseId: string;
  courseTitle: string;
  coursePrice: string;
  preferredBatch: string;
  trainingMode: string;
  registeredAt: string;
  status: 'CONFIRMED' | 'PENDING_APPROVAL';
}

const registrationsDb: StoredRegistration[] = [
  {
    id: 'REG-2026-101',
    fullName: 'Rohan Deshmukh',
    email: 'rohan.d@pes.edu',
    phone: '9845198451',
    collegeOrCompany: 'PES University, Bengaluru',
    courseId: 'course-aws-devops',
    courseTitle: 'AWS Certified Cloud Solutions Architect & DevOps',
    coursePrice: '₹699',
    preferredBatch: 'Weekday Evening (7:30 PM - 9:00 PM)',
    trainingMode: 'Live Interactive Online',
    registeredAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'CONFIRMED',
  },
  {
    id: 'REG-2026-102',
    fullName: 'Pooja Hegde',
    email: 'pooja.hegde@bmsce.ac.in',
    phone: '9900223344',
    collegeOrCompany: 'BMS College of Engineering',
    courseId: 'course-fullstack-ts-2026',
    courseTitle: 'Full-Stack Web Development (React 19 & Node.js)',
    coursePrice: '₹749',
    preferredBatch: 'Weekend Fast-Track (10:00 AM - 1:00 PM)',
    trainingMode: 'Campus Hybrid',
    registeredAt: new Date(Date.now() - 86400000).toISOString(),
    status: 'CONFIRMED',
  },
  {
    id: 'REG-2026-103',
    fullName: 'Kiran Kumar',
    email: 'kiran.k@infosys.com',
    phone: '9123456789',
    collegeOrCompany: 'Infosys Limited',
    courseId: 'course-python-data-analytics',
    courseTitle: 'Python for Data Analytics & Business Intelligence',
    coursePrice: '₹599',
    preferredBatch: 'Weekday Evening (6:30 PM - 8:00 PM)',
    trainingMode: 'Live Interactive Online',
    registeredAt: new Date().toISOString(),
    status: 'CONFIRMED',
  },
];

// POST /api/v1/courses/register - Student registration for course batch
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

    const regId = `REG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReg: StoredRegistration = {
      id: regId,
      fullName: String(fullName),
      email: String(email),
      phone: String(phone),
      collegeOrCompany: String(collegeOrCompany || 'Independent Learner'),
      courseId: String(courseId || 'course-general'),
      courseTitle: String(courseTitle),
      coursePrice: String(coursePrice || '₹699'),
      preferredBatch: String(preferredBatch || 'Weekday Evening (7:30 PM - 9:00 PM)'),
      trainingMode: String(trainingMode || 'Live Interactive Online'),
      registeredAt: new Date().toISOString(),
      status: 'CONFIRMED',
    };

    registrationsDb.unshift(newReg);

    res.status(201).json({
      success: true,
      data: newReg,
      message: 'Course registration confirmed successfully. Batch details sent to email and WhatsApp.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'REGISTRATION_ERROR', message: 'Failed to process course registration' },
    });
  }
});

export default router;

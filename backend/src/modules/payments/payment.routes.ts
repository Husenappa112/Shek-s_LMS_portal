import { Router, Response } from 'express';
import crypto from 'crypto';
import {
  findCourseById,
  enrollStudentInCourse,
  savePaymentRecord,
  findPaymentByOrderId,
  findPaymentsByUserAndCourse,
  updatePaymentRecord,
} from '../../lib/mongodb.js';
import { authenticateJWT, AuthenticatedRequest } from '../../middleware/auth.js';

const router = Router();
router.use(authenticateJWT);

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Strips currency symbols, commas, spaces from a price string and converts to
 * integer paise (1 INR = 100 paise).
 * Examples: '₹699' → 69900  |  '1,299.50' → 129950  |  '0' → 0
 */
function parsePriceToPaise(raw: string | number | undefined): number {
  if (raw === undefined || raw === null) return 0;
  const str = String(raw).replace(/[^\d.]/g, '').trim();
  if (!str) return 0;
  const amount = parseFloat(str);
  if (isNaN(amount) || amount <= 0) return 0;
  return Math.round(amount * 100);
}

function getRazorpaySecret(): string {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error('RAZORPAY_KEY_SECRET environment variable is not configured');
  return secret;
}

function getRazorpayKeyId(): string {
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId) throw new Error('RAZORPAY_KEY_ID environment variable is not configured');
  return keyId;
}

function getRazorpayInstance() {
  // Dynamic require to avoid failing if env vars not set at startup
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const Razorpay = require('razorpay');
  return new Razorpay({
    key_id: getRazorpayKeyId(),
    key_secret: getRazorpaySecret(),
  });
}

// ─── POST /api/v1/payments/create-order ──────────────────────────────────────

router.post('/create-order', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseId } = req.body;
    if (!courseId || typeof courseId !== 'string') {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'courseId is required' } });
      return;
    }

    const user = req.user!;

    // Fetch course from MongoDB — NEVER trust frontend amount
    const course = await findCourseById(courseId);
    if (!course) {
      res.status(404).json({ success: false, error: { code: 'COURSE_NOT_FOUND', message: 'Course not found' } });
      return;
    }

    const amountPaise = parsePriceToPaise(course.price);

    if (amountPaise <= 0) {
      // Free course — no payment needed; just return a flag
      res.json({
        success: true,
        isFree: true,
        message: 'This course is free. No payment required.',
        courseId,
        courseTitle: course.title || course.name || courseId,
      });
      return;
    }

    // Check if already enrolled (idempotency for paid)
    const existingPayments = await findPaymentsByUserAndCourse(user.userId, courseId);
    const alreadyPaid = existingPayments.some((p: any) => p.status === 'PAID');
    if (alreadyPaid) {
      res.json({
        success: true,
        alreadyPaid: true,
        message: 'You have already paid for this course.',
        courseId,
      });
      return;
    }

    const razorpay = getRazorpayInstance();
    const receipt = `rcpt_${courseId.slice(0, 10)}_${Date.now()}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        courseId,
        userId: user.userId,
        userEmail: user.email,
      },
    });

    // Persist PENDING payment record
    await savePaymentRecord({
      razorpayOrderId: order.id,
      userId: user.userId,
      userEmail: user.email.toLowerCase().trim(),
      courseId,
      courseTitle: course.title || course.name || courseId,
      amountPaise,
      currency: 'INR',
      status: 'PENDING',
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: getRazorpayKeyId(),
      courseTitle: course.title || course.name || courseId,
      isFree: false,
    });
  } catch (err: any) {
    console.error('[Payments] create-order error:', err?.message || err);
    if (err?.message?.includes('RAZORPAY_KEY')) {
      res.status(503).json({
        success: false,
        error: { code: 'PAYMENT_NOT_CONFIGURED', message: 'Payment gateway is not configured. Contact support.' },
      });
      return;
    }
    res.status(500).json({ success: false, error: { code: 'ORDER_CREATION_FAILED', message: err?.message || 'Failed to create payment order' } });
  }
});

// ─── POST /api/v1/payments/verify ────────────────────────────────────────────

router.post('/verify', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, courseId } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'razorpayOrderId, razorpayPaymentId, and razorpaySignature are required' },
      });
      return;
    }

    const user = req.user!;

    // Lookup the pending payment record
    const payment = await findPaymentByOrderId(razorpayOrderId);
    if (!payment) {
      res.status(404).json({
        success: false,
        error: { code: 'PAYMENT_NOT_FOUND', message: 'Payment order not found. Please initiate a new order.' },
      });
      return;
    }

    // Ownership check — prevent cross-user payment hijacking
    if (payment.userId !== user.userId) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'This payment order does not belong to you.' },
      });
      return;
    }

    // Idempotency — already verified successfully
    if (payment.status === 'PAID') {
      res.json({
        success: true,
        alreadyVerified: true,
        message: 'Payment was already verified. You are enrolled.',
        courseId: payment.courseId,
      });
      return;
    }

    if (payment.status === 'FAILED') {
      res.status(400).json({
        success: false,
        error: { code: 'PAYMENT_FAILED', message: 'This payment attempt previously failed. Please create a new order.' },
      });
      return;
    }

    // ── HMAC SHA-256 signature verification (timing-safe) ──
    let signatureValid = false;
    try {
      const secret = getRazorpaySecret();
      const body = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expectedHmac = crypto.createHmac('sha256', secret).update(body).digest('hex');
      const expectedBuf = Buffer.from(expectedHmac, 'hex');
      const actualBuf = Buffer.from(razorpaySignature, 'hex');
      signatureValid =
        expectedBuf.length === actualBuf.length &&
        crypto.timingSafeEqual(expectedBuf, actualBuf);
    } catch (_) {
      signatureValid = false;
    }

    if (!signatureValid) {
      await updatePaymentRecord(razorpayOrderId, {
        status: 'FAILED',
        razorpayPaymentId,
        razorpaySignature,
      } as any);
      res.status(400).json({
        success: false,
        error: { code: 'SIGNATURE_INVALID', message: 'Payment signature verification failed. Payment not accepted.' },
      });
      return;
    }

    // ── Mark as PAID and enroll the student ──
    await updatePaymentRecord(razorpayOrderId, {
      status: 'PAID',
      razorpayPaymentId,
      razorpaySignature,
    } as any);

    // Use courseId from body if supplied, otherwise fall back to stored record
    const resolvedCourseId = courseId || payment.courseId;
    const resolvedCourseTitle = payment.courseTitle;

    await enrollStudentInCourse(user.email.toLowerCase().trim(), resolvedCourseId, resolvedCourseTitle);

    res.json({
      success: true,
      message: `Payment verified. You are now enrolled in ${resolvedCourseTitle}.`,
      courseId: resolvedCourseId,
      courseTitle: resolvedCourseTitle,
      razorpayPaymentId,
    });
  } catch (err: any) {
    console.error('[Payments] verify error:', err?.message || err);
    res.status(500).json({ success: false, error: { code: 'VERIFY_FAILED', message: err?.message || 'Payment verification failed' } });
  }
});

// ─── GET /api/v1/payments/status/:courseId ────────────────────────────────────

router.get('/status/:courseId', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const user = req.user!;
    const payments = await findPaymentsByUserAndCourse(user.userId, courseId);
    const paid = payments.find((p: any) => p.status === 'PAID');
    res.json({
      success: true,
      courseId,
      isPaid: !!paid,
      status: paid ? 'PAID' : (payments.length > 0 ? payments[payments.length - 1].status : 'NONE'),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: { code: 'STATUS_FETCH_FAILED', message: err?.message || 'Failed to fetch payment status' } });
  }
});

export default router;

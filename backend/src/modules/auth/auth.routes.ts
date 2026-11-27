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
  createEmailVerificationToken,
  verifyUserEmailByToken,
  generateEmailOtp,
  verifyEmailOtp,
  getOrganizationScopedData,
  getTrainerAssignedData,
  createPasswordResetToken,
  verifyAndResetPassword,
} from '../../lib/mongodb.js';
import { authenticateJWT, AuthenticatedRequest, requireRoles, getJwtSecret } from '../../middleware/auth.js';
import { ensurePrismaUser } from '../../lib/user-mapping.js';
import {
  validateAndNormalizeIndianPhone,
  validateEmail,
  validatePassword,
} from '../../lib/validators.js';
import {
  sendVerificationOtpEmail,
  sendEmail,
  sendPasswordResetEmail,
  verifySmtpConnection,
  getSmtpConfigStatus,
  isSmtpConfigured,
} from '../../lib/mailer.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// Production Security Rate Limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 attempts per 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many authentication attempts. Please try again after 15 minutes.' },
  },
});

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many password reset requests. Please try again after 15 minutes.' },
  },
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().min(1, 'Last name is required').trim(),
  email: z.string().email('Invalid email address format').trim().toLowerCase(),
  phone: z.string().min(1, 'Indian mobile number is required'),
  organizationName: z.string().min(1, 'College / University / Organization is required').trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter (A-Z)')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter (a-z)')
    .regex(/[0-9]/, 'Password must contain at least one number (0-9)')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character (!@#$%^&*)'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
  role: z.enum(['LEARNER', 'TRAINER', 'ORG_ADMIN', 'SUPER_ADMIN']).default('LEARNER'),
  department: z.string().optional(),
  branch: z.string().optional(),
  teachingSpecialization: z.string().optional(),
  yearsOfExperience: z.union([z.number(), z.string()]).optional(),
  portfolioUrl: z.string().optional(),
  organizationSize: z.string().optional(),
  industry: z.string().optional(),
});

// POST /api/v1/auth/login - Strict authentication with bcrypt verification & email check
router.post('/login', authLimiter, async (req: Request, res: Response) => {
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
    const password = parsed.data.password;

    // 1. Query user from MongoDB
    let user = await findUserByEmail(email);

    // 2. Reject if user does not exist - NEVER silently auto-create accounts on login!
    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password. Please verify your credentials or register for an account.',
        },
      });
      return;
    }

    // 3. Verify password with bcrypt (rejects incorrect passwords, no plain text or bypass)
    const storedHash = user.passwordHash || (user as any).password;
    if (!storedHash) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password. Please verify your credentials or register for an account.',
        },
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, storedHash);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password. Please check your credentials.',
        },
      });
      return;
    }

    // 4. Reject unverified accounts and automatically dispatch OTP for instant activation
    if (user.isEmailVerified === false) {
      let otpDispatched = false;
      try {
        const otpResult = await generateEmailOtp(user.email);
        if (otpResult.success) {
          console.log(`[SHEK'sLMS Auth] 🔑 Dispatched login verification OTP for unverified user ${user.email}: ${otpResult.otp}`);
          await sendVerificationOtpEmail({
            email: user.email,
            firstName: user.firstName,
            otp: otpResult.otp,
            expiresInMinutes: 5,
          }).catch(() => {});
          otpDispatched = true;
        }
      } catch (e: any) {
        console.warn('[Auth Login] Auto OTP dispatch notice:', e?.message);
      }

      res.status(403).json({
        success: false,
        error: {
          code: 'EMAIL_NOT_VERIFIED',
          message: 'Please verify your email address before logging in. A 6-digit OTP code has been dispatched to your email.',
          email: user.email,
          otpDispatched,
        },
      });
      return;
    }

    // 5. Reject suspended or inactive accounts
    if (user.status === 'SUSPENDED') {
      res.status(403).json({
        success: false,
        error: {
          code: 'ACCOUNT_SUSPENDED',
          message: 'Your account has been suspended by system administration. Please contact support.',
        },
      });
      return;
    }

    // 6. Update lastLoginAt in MongoDB
    user = await saveUser({
      ...user,
      lastLoginAt: new Date(),
    });

    // 7. Retrieve user enrollments from MongoDB
    const enrollments = await getUserEnrollments(email);

    // 8. Ensure corresponding record in Prisma SQLite (safe multi-tenant mapping)
    const prismaUser = await ensurePrismaUser({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      organizationName: user.organizationName,
      department: user.department,
      branch: user.branch,
      avatarUrl: user.avatarUrl,
    });

    // 9. Generate JWT Token with both MongoDB and Prisma IDs
    const tokenPayload = {
      userId: user.id, // Preserved MongoDB user ID (user-...)
      mongoUserId: user.id,
      prismaUserId: prismaUser ? prismaUser.id : user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationName || 'org-sheks',
      prismaOrgId: prismaUser?.organizationId || null,
    };
    const token = jwt.sign(tokenPayload, getJwtSecret(), { expiresIn: '7d' });

    res.json({
      success: true,
      message: `User ${email} authenticated successfully`,
      data: {
        token,
        database: isConnected() ? 'MongoDB' : 'Resilient Persistent Store',
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone || '',
          role: user.role,
          avatarUrl: user.avatarUrl,
          organizationName: user.organizationName,
          department: user.department,
          branch: user.branch,
          trainerStatus: user.trainerStatus,
          organizationStatus: user.organizationStatus,
          isEmailVerified: user.isEmailVerified,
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

// POST /api/v1/auth/register - Secure registration with validation, role protection & email verification
router.post('/register', authLimiter, async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Registration validation failed',
          details: parsed.error.format(),
        },
      });
      return;
    }

    const {
      firstName,
      lastName,
      email,
      password,
      confirmPassword,
      phone,
      role,
      organizationName,
      department,
      branch,
      teachingSpecialization,
      yearsOfExperience,
      portfolioUrl,
      organizationSize,
      industry,
    } = parsed.data;

    // Reject SUPER_ADMIN registration attempt
    if (role === 'SUPER_ADMIN') {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN_ROLE',
          message: 'Public registration for SUPER_ADMIN is strictly prohibited. Contact system owner.',
        },
      });
      return;
    }

    // Validate and normalize Indian mobile phone number
    const phoneCheck = validateAndNormalizeIndianPhone(phone);
    if (!phoneCheck.valid) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PHONE',
          message: phoneCheck.error || 'Invalid Indian mobile number format',
          field: 'phone',
        },
      });
      return;
    }
    const normalizedPhone = phoneCheck.value!;

    // Validate email strictly
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_EMAIL',
          message: emailCheck.error || 'Invalid email address',
          field: 'email',
        },
      });
      return;
    }
    const normalizedEmail = emailCheck.value!;

    // Check confirmPassword match
    if (confirmPassword && confirmPassword !== password) {
      res.status(400).json({
        success: false,
        error: {
          code: 'PASSWORD_MISMATCH',
          message: 'Passwords do not match.',
          field: 'confirmPassword',
        },
      });
      return;
    }

    // Check if user already exists
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      res.status(409).json({
        success: false,
        error: {
          code: 'USER_ALREADY_EXISTS',
          message: 'This email is registered already, login using OTP.',
          field: 'email',
        },
      });
      return;
    }

    // Hash password with bcrypt
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = `user-${Date.now()}`;

    // Create user document in MongoDB (pending verification)
    const newUser = await saveUser({
      id: userId,
      email: normalizedEmail,
      firstName,
      lastName,
      phone: normalizedPhone,
      passwordHash,
      role,
      isEmailVerified: false,
      trainerStatus: role === 'TRAINER' ? 'PENDING_APPROVAL' : undefined,
      organizationStatus: role === 'ORG_ADMIN' ? 'PENDING_VERIFICATION' : undefined,
      organizationName: organizationName || (role === 'ORG_ADMIN' ? `${firstName}'s Enterprise` : "SHEK's Global Platform"),
      organizationId: organizationName ? organizationName.toLowerCase().replace(/[^a-z0-9]/g, '-') : undefined,
      department: department || (role === 'TRAINER' ? 'Instructional Design' : 'Engineering'),
      branch: branch || 'Bengaluru Campus',
      teachingSpecialization: teachingSpecialization || '',
      yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : 0,
      portfolioUrl: portfolioUrl || '',
      status: 'ACTIVE',
      avatarUrl:
        role === 'TRAINER'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
          : role === 'ORG_ADMIN'
          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
          : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
    });

    // Auto-provision user in Prisma SQLite for seamless course & learning feature compatibility
    await ensurePrismaUser({
      email: normalizedEmail,
      firstName,
      lastName,
      role,
      organizationName,
      department,
      branch,
      avatarUrl: newUser.avatarUrl,
    });

    // Generate 6-digit OTP and companion token
    const otpResult = await generateEmailOtp(normalizedEmail);
    const tokenResult = await createEmailVerificationToken(normalizedEmail);
    console.log(`[SHEK'sLMS Auth] 🔑 Generated verification OTP for ${normalizedEmail}: ${otpResult.otp}`);

    // Dispatch verification OTP email via live Gmail SMTP
    let mailerResult: any = { delivered: false, simulated: false };
    try {
      mailerResult = await sendVerificationOtpEmail({
        email: normalizedEmail,
        firstName,
        otp: otpResult.otp,
        expiresInMinutes: 5,
      });
    } catch (e: any) {
      console.warn('[Registration Mailer Notice]', e?.message);
      mailerResult = { delivered: false, simulated: false, error: e?.message };
    }

    // Record audit log
    await saveAuditLog({
      userId,
      userEmail: normalizedEmail,
      action: 'USER_REGISTERED',
      details: `New ${role} registration: ${firstName} ${lastName} (${normalizedEmail})`,
    });

    const verificationUrl = `/verify-email?token=${tokenResult.rawToken}&email=${encodeURIComponent(normalizedEmail)}`;
    const isDelivered = Boolean(mailerResult.delivered);
    const emailDeliveryStatus = isDelivered ? 'DELIVERED' : 'FAILED';
    const responseMessage = isDelivered
      ? `Registration successful! A 6-digit verification code has been dispatched to ${normalizedEmail}. Please check your inbox and spam folder.`
      : `Account created successfully. However, email delivery encountered an issue (${mailerResult.error || 'SMTP delivery issue'}). Click 'Resend 6-Digit OTP' to retry.`;

    console.log(`[SHEK'sLMS Auth] Registered new user ${normalizedEmail}. Email delivered: ${isDelivered}`);

    res.status(201).json({
      success: true,
      message: responseMessage,
      data: {
        userId: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        phone: newUser.phone,
        role: newUser.role,
        isEmailVerified: false,
        expiresInMinutes: 5,
        cooldownRemainingSeconds: 60,
        delivered: isDelivered,
        emailDeliveryStatus,
        deliveryError: isDelivered ? undefined : mailerResult.error,
      },
    });
  } catch (error) {
    console.error('[Auth Register Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'REGISTRATION_ERROR', message: 'Failed to complete registration' },
    });
  }
});

// GET /api/v1/auth/verify-email - Verify email address with token via query string
router.get('/verify-email', async (req: Request, res: Response) => {
  try {
    const rawToken = (req.query.token as string)?.trim();
    if (!rawToken) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_TOKEN', message: 'Verification token is required' },
      });
      return;
    }

    const result = await verifyUserEmailByToken(rawToken);
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: result.message },
      });
      return;
    }

    res.json({
      success: true,
      message: 'Email successfully verified! You may now log in to SHEK\'sLMS.',
      data: { email: result.email },
    });
  } catch (error: any) {
    console.error('[Verify Email Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'VERIFICATION_ERROR', message: 'Failed to verify email token' },
    });
  }
});

// POST /api/v1/auth/verify-email - Verify email address with token via JSON payload
router.post('/verify-email', async (req: Request, res: Response) => {
  try {
    const rawToken = (req.body.token as string)?.trim() || (req.query.token as string)?.trim();
    if (!rawToken) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_TOKEN', message: 'Verification token is required' },
      });
      return;
    }

    const result = await verifyUserEmailByToken(rawToken);
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: result.message },
      });
      return;
    }

    const verifiedUser = result.email ? await findUserByEmail(result.email) : null;
    let prismaUser = null;
    if (verifiedUser) {
      prismaUser = await ensurePrismaUser({
        email: verifiedUser.email,
        firstName: verifiedUser.firstName,
        lastName: verifiedUser.lastName,
        role: verifiedUser.role,
        organizationName: verifiedUser.organizationName,
        department: verifiedUser.department,
        branch: verifiedUser.branch,
        avatarUrl: verifiedUser.avatarUrl,
      });
    }

    const token = verifiedUser
      ? jwt.sign(
          {
            userId: verifiedUser.id,
            mongoUserId: verifiedUser.id,
            prismaUserId: prismaUser ? prismaUser.id : verifiedUser.id,
            email: verifiedUser.email,
            role: verifiedUser.role,
            organizationId: verifiedUser.organizationName || 'org-sheks',
            prismaOrgId: prismaUser?.organizationId || null,
          },
          getJwtSecret(),
          { expiresIn: '7d' }
        )
      : undefined;

    const enrollments = verifiedUser ? await getUserEnrollments(verifiedUser.email) : [];

    res.json({
      success: true,
      message: "Email successfully verified! You may now access SHEK'sLMS.",
      data: {
        email: result.email,
        token,
        user: verifiedUser
          ? {
              id: verifiedUser.id,
              email: verifiedUser.email,
              firstName: verifiedUser.firstName,
              lastName: verifiedUser.lastName,
              role: verifiedUser.role,
              phone: verifiedUser.phone,
              organizationName: verifiedUser.organizationName,
              department: verifiedUser.department,
              branch: verifiedUser.branch,
              avatarUrl: verifiedUser.avatarUrl,
            }
          : undefined,
        isEmailVerified: true,
        enrollments,
      },
    });
  } catch (error: any) {
    console.error('[Verify Email POST Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'VERIFICATION_ERROR', message: 'Failed to verify email token' },
    });
  }
});

// POST /api/v1/auth/resend-verification - Resend verification email token (Protected from token leakage)
router.post('/resend-verification', authLimiter, async (req: Request, res: Response) => {
  try {
    const email = (req.body.email as string)?.toLowerCase().trim();
    if (!email) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_EMAIL', message: 'Email address is required' },
      });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'No registered user found with that email' },
      });
      return;
    }

    if (user.isEmailVerified) {
      res.status(400).json({
        success: false,
        error: { code: 'ALREADY_VERIFIED', message: 'This email address is already verified. You can log in.' },
      });
      return;
    }

    const tokenResult = await createEmailVerificationToken(email);
    const clientOrigin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173';
    const verificationUrl = `${clientOrigin}/verify-email?token=${tokenResult.rawToken}&email=${encodeURIComponent(email)}`;

    let mailerResult: any = { delivered: false };
    try {
      mailerResult = await sendEmail({
        to: email,
        subject: `[SHEK'sLMS] Verify Your Email Address`,
        text: `Hello ${user.firstName},\n\nPlease verify your email address by clicking this link:\n${verificationUrl}\n\nSHEK'sLMS Engineering Team`,
        html: `
          <div style="font-family: sans-serif; padding: 24px; max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #0f172a; margin-top: 0;">Email Verification</h2>
            <p style="color: #334155; font-size: 14px;">Hello <strong>${user.firstName}</strong>,</p>
            <p style="color: #334155; font-size: 14px;">Please click the button below to verify your email address and activate your SHEK'sLMS account:</p>
            <p style="text-align: center; margin: 24px 0;">
              <a href="${verificationUrl}" style="background: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block;">Verify Email Address</a>
            </p>
            <p style="font-size: 11px; color: #64748b;">If you did not register, please disregard this email.</p>
          </div>
        `,
      });
    } catch (err: any) {
      console.warn('[Resend Verification Mailer Error]', err?.message);
    }

    res.json({
      success: true,
      message: 'A fresh verification link has been dispatched to your email address.',
      data: {
        email,
        delivered: mailerResult.delivered,
      },
    });
  } catch (error: any) {
    console.error('[Resend Verification Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'RESEND_ERROR', message: 'Failed to resend verification email' },
    });
  }
});

// POST /api/v1/auth/verify-otp - Verify 6-digit email OTP (Protected with Rate Limiting)
router.post('/verify-otp', authLimiter, async (req: Request, res: Response) => {
  try {
    const email = (req.body.email as string)?.trim().toLowerCase();
    const otp = (req.body.otp as string)?.trim();

    if (!email || !otp) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Email address and 6-digit OTP code are required.' },
      });
      return;
    }

    const result = await verifyEmailOtp(email, otp);
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_OTP',
          message: result.message,
          attemptsRemaining: result.attemptsRemaining,
        },
      });
      return;
    }

    const verifiedUser = result.user || (await findUserByEmail(email));
    let prismaUser = null;
    if (verifiedUser) {
      prismaUser = await ensurePrismaUser({
        email: verifiedUser.email,
        firstName: verifiedUser.firstName,
        lastName: verifiedUser.lastName,
        role: verifiedUser.role,
        organizationName: verifiedUser.organizationName,
        department: verifiedUser.department,
        branch: verifiedUser.branch,
        avatarUrl: verifiedUser.avatarUrl,
      });
    }

    const token = verifiedUser
      ? jwt.sign(
          {
            userId: verifiedUser.id,
            mongoUserId: verifiedUser.id,
            prismaUserId: prismaUser ? prismaUser.id : verifiedUser.id,
            email: verifiedUser.email,
            role: verifiedUser.role,
            organizationId: verifiedUser.organizationName || 'org-sheks',
            prismaOrgId: prismaUser?.organizationId || null,
          },
          getJwtSecret(),
          { expiresIn: '7d' }
        )
      : undefined;

    const enrollments = verifiedUser ? await getUserEnrollments(verifiedUser.email) : [];

    res.json({
      success: true,
      message: result.message,
      data: {
        token,
        user: verifiedUser
          ? {
              id: verifiedUser.id,
              email: verifiedUser.email,
              firstName: verifiedUser.firstName,
              lastName: verifiedUser.lastName,
              role: verifiedUser.role,
              phone: verifiedUser.phone,
              organizationName: verifiedUser.organizationName,
              department: verifiedUser.department,
              branch: verifiedUser.branch,
              avatarUrl: verifiedUser.avatarUrl,
            }
          : undefined,
        email: verifiedUser?.email || email,
        isEmailVerified: true,
        enrollments,
      },
    });
  } catch (error: any) {
    console.error('[Verify OTP Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'VERIFICATION_ERROR', message: 'Failed to verify email OTP' },
    });
  }
});

// POST /api/v1/auth/login-otp - Dispatch 6-digit OTP for passwordless login (Rate limited)
router.post('/login-otp', authLimiter, async (req: Request, res: Response) => {
  try {
    const email = (req.body.email as string)?.trim().toLowerCase();
    if (!email) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_EMAIL', message: 'Email address is required.' },
      });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'No registered account found with that email address. Please register first.' },
      });
      return;
    }

    const otpResult = await generateEmailOtp(email);
    if (!otpResult.success) {
      res.status(429).json({
        success: false,
        error: {
          code: 'COOLDOWN_ACTIVE',
          message: otpResult.message,
          cooldownRemainingSeconds: otpResult.cooldownRemainingSeconds,
        },
      });
      return;
    }

    console.log(`[SHEK'sLMS Auth] 🔑 Generated login OTP for ${email}: ${otpResult.otp}`);

    const mailerResult = await sendVerificationOtpEmail({
      email,
      firstName: user.firstName,
      otp: otpResult.otp,
      expiresInMinutes: 5,
    });

    const isDelivered = Boolean(mailerResult.delivered);
    const responseMsg = isDelivered
      ? `A fresh 6-digit verification code has been dispatched to ${email}.`
      : `Verification code generated. Email delivery notice: ${mailerResult.error || 'SMTP delivery issue'}.`;

    res.json({
      success: true,
      message: responseMsg,
      data: {
        email,
        expiresInMinutes: 5,
        cooldownRemainingSeconds: 60,
        delivered: isDelivered,
        emailDeliveryStatus: isDelivered ? 'DELIVERED' : 'FAILED',
        deliveryError: isDelivered ? undefined : mailerResult.error,
        simulated: mailerResult.simulated,
      },
    });
  } catch (error: any) {
    console.error('[Login OTP Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'LOGIN_OTP_ERROR', message: 'Failed to dispatch login OTP' },
    });
  }
});

// POST /api/v1/auth/resend-otp - Resend 6-digit verification OTP with 60s cooldown (Rate limited)
router.post('/resend-otp', authLimiter, async (req: Request, res: Response) => {
  try {
    const email = (req.body.email as string)?.trim().toLowerCase();
    if (!email) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_EMAIL', message: 'Email address is required.' },
      });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      res.status(404).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'No registered account found with that email address.' },
      });
      return;
    }

    const isLogin = req.body.isLogin === true || req.body.intent === 'login';

    // Allow OTP dispatch for both login and verification
    const otpResult = await generateEmailOtp(email);
    if (!otpResult.success) {
      res.status(429).json({
        success: false,
        error: {
          code: 'COOLDOWN_ACTIVE',
          message: otpResult.message,
          cooldownRemainingSeconds: otpResult.cooldownRemainingSeconds,
        },
      });
      return;
    }

    console.log(`[SHEK'sLMS Auth] 🔑 Generated login OTP for ${email}: ${otpResult.otp}`);

    const mailerResult = await sendVerificationOtpEmail({
      email,
      firstName: user.firstName,
      otp: otpResult.otp,
      expiresInMinutes: 5,
    });

    const isDelivered = Boolean(mailerResult.delivered);
    const responseMsg = isDelivered
      ? `A fresh 6-digit verification code has been dispatched to ${email}.`
      : `Verification code generated. Email delivery notice: ${mailerResult.error || 'SMTP delivery issue'}.`;

    res.json({
      success: true,
      message: responseMsg,
      data: {
        email,
        expiresInMinutes: 5,
        cooldownRemainingSeconds: 60,
        delivered: isDelivered,
        emailDeliveryStatus: isDelivered ? 'DELIVERED' : 'FAILED',
        deliveryError: isDelivered ? undefined : mailerResult.error,
        simulated: mailerResult.simulated,
      },
    });
  } catch (error: any) {
    console.error('[Resend OTP Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'RESEND_ERROR', message: 'Failed to resend verification OTP' },
    });
  }
});

// POST /api/v1/auth/forgot-password - Dispatch password reset email link (Rate limited)
router.post('/forgot-password', passwordResetLimiter, async (req: Request, res: Response) => {
  try {
    const email = (req.body.email as string)?.trim().toLowerCase();
    if (!email) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_EMAIL', message: 'Email address is required.' },
      });
      return;
    }

    const resetResult = await createPasswordResetToken(email);

    // Generic response to prevent user account enumeration
    if (!resetResult.success || !resetResult.user) {
      res.json({
        success: true,
        message: 'If an account exists with that email address, a password reset link has been dispatched.',
        delivered: false,
      });
      return;
    }

    const clientOrigin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientOrigin}/?tab=reset-password&token=${resetResult.token}&email=${encodeURIComponent(email)}`;

    let mailerResult: any = { delivered: false };
    try {
      mailerResult = await sendPasswordResetEmail({
        email,
        firstName: resetResult.user.firstName || 'Learner',
        resetUrl,
        expiresInMinutes: 60,
      });
    } catch (e: any) {
      console.warn('[Forgot Password Mailer Notice]', e?.message);
    }

    res.json({
      success: true,
      message: 'If an account exists with that email address, a password reset link has been dispatched.',
      delivered: mailerResult.delivered,
    });
  } catch (error: any) {
    console.error('[Forgot Password Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'FORGOT_PASSWORD_ERROR', message: 'Failed to process password reset request.' },
    });
  }
});

// POST /api/v1/auth/reset-password - Verify reset token and set new password
router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const token = (req.body.token as string)?.trim();
    const newPassword = (req.body.password as string) || (req.body.newPassword as string);

    if (!token || !newPassword) {
      res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Reset token and new password are required.' },
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        error: { code: 'WEAK_PASSWORD', message: 'Password must be at least 8 characters long.' },
      });
      return;
    }

    const result = await verifyAndResetPassword(token, newPassword);
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: { code: 'RESET_FAILED', message: result.message },
      });
      return;
    }

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error: any) {
    console.error('[Reset Password Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'RESET_PASSWORD_ERROR', message: 'Failed to reset password.' },
    });
  }
});

// GET /api/v1/auth/smtp-status - Check SMTP configuration status (safe masked telemetry)
router.get('/smtp-status', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: getSmtpConfigStatus(),
  });
});

// GET /api/v1/auth/smtp-verify - Verify live SMTP connection and authentication
router.get('/smtp-verify', async (_req: Request, res: Response) => {
  try {
    const verification = await verifySmtpConnection();
    res.json({
      success: verification.verified,
      message: verification.verified
        ? 'SMTP server verified successfully. Live email transmission ready.'
        : `SMTP verification failed: ${verification.error || 'Connection error'}`,
      data: verification,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SMTP_VERIFY_ERROR',
        message: err?.message || 'Failed to verify SMTP connection',
      },
    });
  }
});

// POST /api/v1/auth/test-email - Test actual email delivery to an address
router.post('/test-email', async (req: Request, res: Response) => {
  try {
    const to = (req.body.to as string)?.trim().toLowerCase() || 'hhusenappa112@gmail.com';
    const emailResult = await sendEmail({
      to,
      subject: `[SHEK'sLMS] Test Email Transmission`,
      text: `Hello,\n\nThis is a test email sent from the SHEK'sLMS backend server.\nSMTP Host: ${process.env.SMTP_HOST || 'smtp.gmail.com'}\nStatus: Verified\n\nSHEK'sLMS Engineering Team`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #1e3a8a; margin-top: 0;">SHEK'sLMS Live Email Test</h2>
          <p style="color: #334155; font-size: 14px;">This test email confirms that your Gmail SMTP configuration in <code>backend/.env</code> is operating correctly.</p>
          <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 12px; color: #065f46; font-size: 13px; font-weight: 600;">
            ✓ SMTP Connection &amp; Authentication: Verified
          </div>
          <p style="font-size: 11px; color: #64748b; margin-top: 16px;">
            Dispatched at: ${new Date().toISOString()}<br>
            SHEK'sLMS Platform &middot; Founder Shekanna H (+91 7022615394)
          </p>
        </div>
      `,
    });

    if (emailResult.success) {
      res.json({
        success: true,
        message: `Test email successfully delivered to ${to}`,
        data: emailResult,
      });
    } else {
      res.status(400).json({
        success: false,
        message: `Failed to deliver test email: ${emailResult.error}`,
        data: emailResult,
      });
    }
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: { code: 'TEST_EMAIL_ERROR', message: err?.message || 'Failed to dispatch test email' },
    });
  }
});

// GET /api/v1/auth/trainer-studio - Scoped course studio data for authenticated trainer
router.get('/trainer-studio', authenticateJWT, requireRoles(['TRAINER', 'SUPER_ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    let targetTrainer = caller.email;
    if (caller.role === 'SUPER_ADMIN') {
      targetTrainer = (req.query.trainer as string) || (req.headers['x-user-email'] as string) || caller.email;
    }

    const studioData = await getTrainerAssignedData(targetTrainer);
    res.json({
      success: true,
      data: studioData,
    });
  } catch (error: any) {
    console.error('[Trainer Studio Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'STUDIO_DATA_ERROR', message: 'Failed to retrieve trainer studio data' },
    });
  }
});

// GET /api/v1/auth/org-console - Scoped organization data for authenticated org owner
router.get('/org-console', authenticateJWT, requireRoles(['ORG_ADMIN', 'SUPER_ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const requestedOrg = (req.query.org as string) || (req.query.orgId as string) || (req.headers['x-organization'] as string);

    // Resolve caller's authorized organization
    let callerOrg = caller.organizationId || (caller as any).orgId || '';
    if (!callerOrg) {
      const user = await findUserByEmail(caller.email);
      callerOrg = user?.organizationName || '';
    }

    let targetOrg = callerOrg;
    if (caller.role === 'SUPER_ADMIN') {
      targetOrg = requestedOrg || callerOrg || 'CloudScale Technologies';
    } else {
      // Cross-organization boundary: Non-super-admins cannot access other organizations
      if (requestedOrg && requestedOrg.toLowerCase() !== callerOrg.toLowerCase()) {
        res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN', message: "Access denied. You cannot access another organization's console." },
        });
        return;
      }
      if (!targetOrg) {
        targetOrg = 'CloudScale Technologies';
      }
    }

    const consoleData = await getOrganizationScopedData(targetOrg);
    res.json({
      success: true,
      data: consoleData,
    });
  } catch (error: any) {
    console.error('[Org Console Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'ORG_DATA_ERROR', message: 'Failed to retrieve organization console data' },
    });
  }
});

// POST /api/v1/auth/save-progress - Saves module/lesson ticks in MongoDB (Protected: Authenticated Learner)
router.post('/save-progress', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const { email, courseId, lessonId, isCompleted, totalCourseLessons, courseTitle } = req.body;
    if (!email || !courseId || !lessonId) {
      res.status(400).json({ success: false, message: 'Missing progress data parameters' });
      return;
    }

    // Verify caller ownership
    if (caller.role !== 'SUPER_ADMIN' && caller.email.toLowerCase() !== email.toLowerCase()) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot modify another user's progress." },
      });
      return;
    }

    const updated = await updateLessonProgressInDb(
      email,
      courseId,
      lessonId,
      Boolean(isCompleted),
      totalCourseLessons ? Number(totalCourseLessons) : 6,
      courseTitle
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

// POST /api/v1/auth/save-quiz - Saves quiz attempt in MongoDB (Protected: Authenticated Learner)
router.post('/save-quiz', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const { userEmail, courseId, subjectTitle, score, passed, answers } = req.body;
    if (!userEmail || !courseId || score === undefined) {
      res.status(400).json({ success: false, message: 'Missing quiz parameters' });
      return;
    }

    // Verify caller ownership
    if (caller.role !== 'SUPER_ADMIN' && caller.email.toLowerCase() !== userEmail.toLowerCase()) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot record quiz results for another user." },
      });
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

// GET /api/v1/auth/users - Lists all stored/logged-in users in MongoDB (Admin only)
router.get('/users', authenticateJWT, requireRoles(['SUPER_ADMIN', 'ORG_ADMIN']), async (_req: AuthenticatedRequest, res: Response) => {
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

// GET /api/v1/auth/all-data - Complete MongoDB dump (SUPER_ADMIN only)
router.get('/all-data', authenticateJWT, requireRoles(['SUPER_ADMIN']), async (_req: AuthenticatedRequest, res: Response) => {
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

// GET /api/v1/auth/user-data/:email - Fetches profile & data from MongoDB (Protected: Self or Super Admin)
router.get('/user-data/:email', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const email = req.params.email.toLowerCase().trim();

    // Verify permission
    if (caller.role !== 'SUPER_ADMIN' && caller.email.toLowerCase() !== email) {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: "Access denied. You cannot view another user's full data record." },
      });
      return;
    }

    const user = await findUserByEmail(email);
    const enrollments = await getUserEnrollments(email);
    const quizResults = await getUserQuizResults(email);

    // Sanitize user passwords and sensitive fields
    let safeUser: any = null;
    if (user) {
      const { passwordHash, passwordResetTokenHash, ...rest } = user as any;
      safeUser = rest;
    }

    res.json({
      success: true,
      data: {
        user: safeUser,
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

// PATCH /api/v1/auth/users/:id - Update user role or status in MongoDB (SUPER_ADMIN only)
router.patch('/users/:id', authenticateJWT, requireRoles(['SUPER_ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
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
      userId: req.user?.userId || 'admin-action',
      userEmail: req.user?.email || 'shekannah2003@gmail.com',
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

// GET /api/v1/auth/audit-logs - Retrieve security audit trail from MongoDB (SUPER_ADMIN only)
router.get('/audit-logs', authenticateJWT, requireRoles(['SUPER_ADMIN']), async (_req: AuthenticatedRequest, res: Response) => {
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

// POST /api/v1/auth/audit-log - Record new administrative action in MongoDB (SUPER_ADMIN only)
router.post('/audit-log', authenticateJWT, requireRoles(['SUPER_ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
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
      userEmail: userEmail || req.user?.email,
    });
    res.json({ success: true, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to log audit event' });
  }
});

// GET /api/v1/auth/analytics - Real-time MongoDB platform statistics (Admins only)
router.get('/analytics', authenticateJWT, requireRoles(['SUPER_ADMIN', 'ORG_ADMIN']), async (_req: AuthenticatedRequest, res: Response) => {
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

import 'dotenv/config';
import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRouter from './modules/auth/auth.routes.js';
import coursesRouter from './modules/courses/courses.routes.js';
import learnersRouter from './modules/learner/learner.routes.js';
import studentRouter from './modules/learner/student.routes.js';
import aiRouter from './modules/ai/ai.routes.js';
import adminRouter from './modules/admin/admin.routes.js';
import contactRouter from './modules/contact/contact.routes.js';
import remindersRouter from './modules/learner/reminders.routes.js';
import paymentsRouter from './modules/payments/payment.routes.js';
import { connectMongoDB, isConnected } from './lib/mongodb.js';

const app = express();
const PORT = process.env.PORT || 5001;

// Trust reverse proxy (Nginx / Cloudflare / AWS ALB) for correct client IP detection in rate limiting and logs
app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5001',
  'http://127.0.0.1:5001',
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  'http://localhost',
  'http://127.0.0.1',
  'http://shekslms.com',
  'https://shekslms.com',
  'http://www.shekslms.com',
  'https://www.shekslms.com',
];

// Normalize and dynamically incorporate environment origins (CLIENT_URL, FRONTEND_URL)
function getNormalizedEnvOrigins(): string[] {
  const envVars = [process.env.CLIENT_URL, process.env.FRONTEND_URL];
  const origins: string[] = [];

  for (const envVal of envVars) {
    if (!envVal || typeof envVal !== 'string') continue;
    // Support comma-separated origins if specified
    const parts = envVal.split(',');
    for (const part of parts) {
      const trimmed = part.trim().replace(/\/+$/, '');
      if (trimmed && (trimmed.startsWith('http://') || trimmed.startsWith('https://'))) {
        origins.push(trimmed);
      }
    }
  }

  return origins;
}

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...getNormalizedEnvOrigins()]));

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin ? origin.trim().replace(/\/+$/, '') : origin;
      // Allow requests with no origin (mobile apps, curl, postman) or matching allowed origins
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        (normalizedOrigin && allowedOrigins.includes(normalizedOrigin)) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        callback(null, true);
      } else if (process.env.NODE_ENV !== 'production') {
        callback(null, true); // Permissive in dev to avoid blocking valid preview clients
      } else {
        callback(new Error('CORS access denied: Unauthorized origin'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-user-email', 'x-request-id'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Rate limiting for API & Authentication endpoints
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later.' } },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'AUTH_RATE_LIMITED', message: 'Too many authentication attempts, please try again later.' } },
});

app.use('/api', apiLimiter);
app.use('/api/v1/auth', authLimiter);
app.use('/api/auth', authLimiter);

// Connect to MongoDB (fail fast in production so ephemeral fallback is never used)
connectMongoDB().catch((err) => {
  console.error('[MongoDB Initialization Error]', err?.message || err);
  if (process.env.NODE_ENV === 'production') {
    console.error('[CRITICAL] Halting server startup because production MongoDB connection failed.');
    process.exit(1);
  }
});

// Health check endpoint
const healthHandler = (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: "SHEK'sLMS API",
    port: Number(PORT),
    version: '1.0.0',
    database: isConnected() ? 'MongoDB (Connected)' : 'Resilient Persistent Store (Active)',
    portals: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER'],
  });
};
app.get('/api/health', healthHandler);
app.get('/health', healthHandler);
app.get('/api/v1/health', healthHandler);

// Mount module routes
app.use('/api/v1/auth', authRouter);
app.use('/api/auth', authRouter);
app.use('/api/v1/contact', contactRouter);
app.use('/api/contact', contactRouter);
app.use('/api/v1/courses', coursesRouter);
app.use('/api/v1/learners', learnersRouter);
app.use('/api/student/reminders', remindersRouter);
app.use('/api/v1/student/reminders', remindersRouter);
app.use('/api/v1/learner/reminders', remindersRouter);
app.use('/api/v1/learners/reminders', remindersRouter);
app.use('/api/student', studentRouter);
app.use('/api/v1/student', studentRouter);
app.use('/api/v1/ai', aiRouter);
app.use('/api/admin', adminRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/payments', paymentsRouter);
app.use('/api/payments', paymentsRouter);

// 404 handler for unknown API routes
app.use('/api', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `API endpoint ${req.method} ${req.originalUrl} not found`,
    },
  });
});

// Centralized error handler (prevents leaking stack traces in production)
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  const isCorsError = err?.message?.includes('CORS access denied');
  const statusCode = isCorsError ? 403 : err?.status || err?.statusCode || 500;
  const code = isCorsError ? 'CORS_FORBIDDEN' : err?.code || 'INTERNAL_SERVER_ERROR';
  const message =
    process.env.NODE_ENV === 'production' && statusCode >= 500
      ? 'An unexpected internal server error occurred.'
      : err?.message || 'Internal server error';

  if (statusCode >= 500) {
    console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err?.message || err);
  }

  res.status(statusCode).json({
    success: false,
    error: { code, message },
  });
});

const server = app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`[SHEK'sLMS] API running on http://127.0.0.1:${PORT}`);
  console.log(`[SHEK'sLMS] Database Driver: MongoDB (Mongoose 9.11.4)`);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`[SHEK'sLMS] Port ${PORT} is busy. Server instance is already bound or occupied.`);
  } else {
    console.error(`[SHEK'sLMS] Server runtime error:`, err?.message || err);
  }
});

export default app;


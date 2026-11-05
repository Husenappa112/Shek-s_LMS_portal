import 'dotenv/config';
import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import authRouter from './modules/auth/auth.routes.js';
import coursesRouter from './modules/courses/courses.routes.js';
import learnersRouter from './modules/learner/learner.routes.js';
import studentRouter from './modules/learner/student.routes.js';
import aiRouter from './modules/ai/ai.routes.js';
import adminRouter from './modules/admin/admin.routes.js';
import contactRouter from './modules/contact/contact.routes.js';
import remindersRouter from './modules/learner/reminders.routes.js';
import { connectMongoDB, isConnected } from './lib/mongodb.js';

const app = express();
const PORT = process.env.PORT || 5001;

// Trust reverse proxy (Nginx / Cloudflare / AWS ALB) for correct client IP detection in rate limiting and logs
app.set('trust proxy', 1);

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

const allowedOrigins = [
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

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, postman) or matching allowed origins
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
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
app.use(morgan('dev'));

// Connect to MongoDB
connectMongoDB().catch((err) => {
  console.warn('[MongoDB Initialization Notice]', err?.message || err);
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


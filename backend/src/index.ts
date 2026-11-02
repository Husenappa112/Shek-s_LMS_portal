import 'dotenv/config';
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
import { connectMongoDB, isConnected } from './lib/mongodb.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Connect to MongoDB
connectMongoDB().catch((err) => {
  console.warn('[MongoDB Initialization Notice]', err);
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: "SHEK'sLMS API",
    version: '1.0.0',
    database: isConnected() ? 'MongoDB (Connected)' : 'Resilient Persistent Store (Active)',
    portals: ['SUPER_ADMIN', 'ORG_ADMIN', 'TRAINER', 'LEARNER'],
  });
});

// Mount module routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/courses', coursesRouter);
app.use('/api/v1/learners', learnersRouter);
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
    console.error(`[SHEK'sLMS] Server runtime error:`, err);
  }
});

export default app;


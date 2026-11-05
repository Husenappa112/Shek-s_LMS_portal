import { Router, Request, Response } from 'express';
import {
  generateCourseWithAI,
  askAILearningAssistant,
  generateQuizWithAI,
  evaluateAssignmentWithAI,
  recommendLearningPathWithAI,
} from './ai.service.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// AI Query Rate Limiter: Protects Gemini API quotas and prevents Denial-of-Service
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 AI inquiries per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'AI_RATE_LIMIT_EXCEEDED', message: 'AI inquiry rate limit exceeded. Please wait a moment before sending more queries.' },
  },
});

router.use(aiRateLimiter);

// POST /api/v1/ai/generate-course (TalentCraft AI)
router.post('/generate-course', async (req: Request, res: Response) => {
  try {
    const { topic, level = 'INTERMEDIATE' } = req.body;
    if (!topic || typeof topic !== 'string') {
      res.status(400).json({ success: false, error: { message: 'Topic is required' } });
      return;
    }

    const courseData = await generateCourseWithAI(topic, level);
    res.json({
      success: true,
      data: courseData,
      message: 'Course curriculum synthesized successfully with AI',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to generate course' } });
  }
});

// POST /api/v1/ai/chat-assistant (Accepts question, message, or prompt)
router.post('/chat-assistant', async (req: Request, res: Response) => {
  try {
    const query = req.body.question || req.body.message || req.body.prompt;
    const courseTitle = req.body.courseTitle || 'SHEK\'sLMS Technical Training';
    const lessonContext = req.body.lessonContext || req.body.courseContext || req.body.context;
    const history = req.body.history || req.body.messages || [];
    const userEmail = req.body.userEmail || req.headers['x-user-email'] || req.body.email;
    const userId = req.body.userId || req.headers['x-user-id'] || req.body.id;

    if (!query || typeof query !== 'string') {
      res.status(400).json({ success: false, error: { message: 'Question/message is required' } });
      return;
    }

    const result = await askAILearningAssistant(query, courseTitle, lessonContext, {
      history: Array.isArray(history) ? history : [],
      userEmail: typeof userEmail === 'string' ? userEmail : undefined,
      userId: typeof userId === 'string' ? userId : undefined,
    });
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to process AI inquiry' } });
  }
});

// POST /api/v1/ai/generate-quiz
router.post('/generate-quiz', async (req: Request, res: Response) => {
  try {
    const { topic = 'Full-Stack Engineering', count = 3 } = req.body;
    const quiz = await generateQuizWithAI(topic, Number(count) || 3);
    res.json({
      success: true,
      data: quiz,
      message: 'Quiz questions generated successfully with AI',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to generate quiz questions' } });
  }
});

// POST /api/v1/ai/evaluate-assignment
router.post('/evaluate-assignment', async (req: Request, res: Response) => {
  try {
    const {
      title = 'Student Submission',
      codeOrContent = '',
      taskDescription = 'Industrial Capstone Project',
    } = req.body;

    const evaluation = await evaluateAssignmentWithAI(title, codeOrContent, taskDescription);
    res.json({
      success: true,
      data: evaluation,
      message: 'Assignment evaluated successfully with AI',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to evaluate assignment' } });
  }
});

// POST /api/v1/ai/recommend-path
router.post('/recommend-path', async (req: Request, res: Response) => {
  try {
    const { skills = ['TypeScript', 'Cloud'], interests = 'DevOps & FullStack' } = req.body;
    const recommendation = await recommendLearningPathWithAI(skills, interests);
    res.json({
      success: true,
      data: recommendation,
      message: 'Personalized learning path recommended with AI',
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to generate recommendation' } });
  }
});

export default router;

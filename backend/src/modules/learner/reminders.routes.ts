import { Router, Request, Response } from 'express';
import {
  getReminderSettings,
  saveReminderSettings,
  snoozeReminder,
  findUserByEmail,
  ReminderSettings,
} from '../../lib/mongodb.js';
import { authenticateJWT, AuthenticatedRequest } from '../../middleware/auth.js';

const router = Router();

/**
 * Helper to resolve user email from JWT token or request body/query
 */
function resolveEmail(req: Request): string {
  const authReq = req as AuthenticatedRequest;
  if (authReq.user?.email) {
    return authReq.user.email.toLowerCase().trim();
  }
  const bodyEmail = (req.body?.email as string)?.toLowerCase().trim();
  if (bodyEmail) return bodyEmail;
  const queryEmail = (req.query?.email as string)?.toLowerCase().trim();
  if (queryEmail) return queryEmail;
  const headerEmail = (req.headers['x-user-email'] as string)?.toLowerCase().trim();
  if (headerEmail) return headerEmail;
  return 'shekannah2003@gmail.com'; // Default learner fallback
}

/**
 * GET /api/v1/learner/reminders
 * Retrieves user's reminder configuration from MongoDB
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const email = resolveEmail(req);
    const settings = await getReminderSettings(email);
    res.json({
      success: true,
      message: `Reminder settings loaded for ${email}`,
      data: settings,
    });
  } catch (error: any) {
    console.error('[Reminders Routes] GET / error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to fetch reminder settings' },
    });
  }
});

/**
 * POST /api/v1/learner/reminders
 * Saves updated reminder configuration to MongoDB
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const email = resolveEmail(req);
    const updates = req.body?.settings || req.body;
    const updatedSettings = await saveReminderSettings(email, updates);
    res.json({
      success: true,
      message: 'Learning reminder settings saved successfully.',
      data: updatedSettings,
    });
  } catch (error: any) {
    console.error('[Reminders Routes] POST / error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to save reminder settings' },
    });
  }
});

/**
 * POST /api/v1/learner/reminders/trigger-test
 * Dispatches an instant test alert confirmation
 */
router.post('/trigger-test', async (req: Request, res: Response) => {
  try {
    const email = resolveEmail(req);
    const user = await findUserByEmail(email);
    const firstName = user?.firstName || 'Learner';

    res.json({
      success: true,
      message: `Test reminder alert triggered successfully for ${email}.`,
      data: {
        email,
        title: "⏰ SHEK'sLMS Learning Alarm",
        body: `Hello ${firstName}, this is your scheduled study alarm! Keep your learning streak alive.`,
        sound: true,
        triggeredAt: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error('[Reminders Routes] POST /trigger-test error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to trigger test reminder' },
    });
  }
});

/**
 * POST /api/v1/learner/reminders/snooze
 * Snoozes current reminder for specified duration (e.g. 10 minutes)
 */
router.post('/snooze', async (req: Request, res: Response) => {
  try {
    const email = resolveEmail(req);
    const durationMinutes = Number(req.body?.durationMinutes) || 10;
    const result = await snoozeReminder(email, durationMinutes);
    res.json({
      success: true,
      message: result.message,
      data: {
        email,
        snoozedUntil: result.snoozedUntil,
        durationMinutes,
        settings: result.settings,
      },
    });
  } catch (error: any) {
    console.error('[Reminders Routes] POST /snooze error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'SERVER_ERROR', message: error?.message || 'Failed to snooze reminder' },
    });
  }
});

export default router;

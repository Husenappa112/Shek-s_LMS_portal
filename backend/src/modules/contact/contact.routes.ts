import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { saveContactInquiry } from '../../lib/mongodb.js';
import { sendContactInquiryNotification } from '../../lib/mailer.js';

const router = Router();

const contactInquirySchema = z.object({
  fullName: z.string().min(1, 'Full name is required').trim(),
  workEmail: z.string().email('Valid work or personal email address is required').trim().toLowerCase(),
  company: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  topic: z.string().min(1, 'Inquiry topic is required').trim(),
  message: z.string().min(1, 'Inquiry message is required').trim(),
});

// POST /api/v1/contact/inquiry - Submit inquiry and dispatch notification to shekannah2003@gmail.com
router.post('/inquiry', async (req: Request, res: Response) => {
  try {
    const parsed = contactInquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid inquiry data format',
          details: parsed.error.format(),
        },
      });
      return;
    }

    const { fullName, workEmail, company, phone, topic, message } = parsed.data;
    const submittedAt = new Date();

    // 1. Dispatch real email notification via Gmail SMTP to shekannah2003@gmail.com
    let mailerResult: any = { delivered: false, simulated: false };
    try {
      mailerResult = await sendContactInquiryNotification({
        fullName,
        workEmail,
        company,
        phone,
        topic,
        message,
        submittedAt,
      });
    } catch (e: any) {
      console.warn('[Contact Inquiry Mailer Notice]', e?.message);
      mailerResult = { delivered: false, error: e?.message };
    }

    // 2. Persist inquiry in MongoDB and local store
    const inquiryRecord = await saveContactInquiry({
      fullName,
      workEmail,
      company,
      phone,
      topic,
      message,
      createdAt: submittedAt,
      status: 'RECEIVED',
      emailDelivered: Boolean(mailerResult.delivered),
      messageId: mailerResult.messageId,
    });

    console.log(`[SHEK'sLMS Contact] Inquiry saved (${inquiryRecord.id}). Email delivered: ${mailerResult.delivered}`);

    res.status(201).json({
      success: true,
      message: mailerResult.delivered
        ? 'Inquiry received successfully! Our architecture team will contact you shortly.'
        : 'Inquiry received and logged. Notification delivery in progress.',
      data: {
        inquiryId: inquiryRecord.id,
        delivered: Boolean(mailerResult.delivered),
        submittedAt,
      },
    });
  } catch (error: any) {
    console.error('[Contact Inquiry Error]', error);
    res.status(500).json({
      success: false,
      error: { code: 'INQUIRY_PROCESSING_ERROR', message: 'Failed to process inquiry submission.' },
    });
  }
});

export default router;

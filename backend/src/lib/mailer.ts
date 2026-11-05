import 'dotenv/config';
import dns from 'dns';
try {
  dns.setDefaultResultOrder('ipv4first');
} catch {}
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export interface MailerResult {
  success: boolean;
  delivered: boolean;
  simulated: boolean;
  messageId?: string;
  error?: string;
  diagnostic?: string;
}

export interface OtpDeliveryPayload {
  email: string;
  firstName: string;
  otp: string;
  expiresInMinutes: number;
}

export interface SmtpVerificationResult {
  verified: boolean;
  configured: boolean;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  from: string;
  error?: string;
  code?: string;
}

/**
 * Checks whether SMTP credentials (Host, User, Pass) are non-empty in environment variables.
 */
export function isSmtpConfigured(): boolean {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  return Boolean(host && user && pass);
}

/**
 * Returns safe diagnostic info about current SMTP configuration without leaking secrets.
 */
export function getSmtpConfigStatus(): {
  configured: boolean;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  from: string;
} {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const rawUser = process.env.SMTP_USER?.trim() || '';
  const maskedUser = rawUser
    ? `${rawUser.slice(0, 3)}***@${rawUser.split('@')[1] || 'gmail.com'}`
    : '(not set)';
  const from = process.env.EMAIL_FROM || `"SHEK'sLMS" <${rawUser || 'noreply@shekslms.com'}>`;

  return {
    configured: isSmtpConfigured(),
    host,
    port,
    secure,
    user: maskedUser,
    from,
  };
}

/**
 * Creates or retrieves a cached Nodemailer transporter instance.
 */
let cachedTransporter: Transporter | null = null;

export function getTransporter(): Transporter | null {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!host || !user || !pass) {
    return null;
  }

  // Reuse existing transporter unless environment changed
  if (cachedTransporter) {
    return cachedTransporter;
  }

  const isGmail = host.toLowerCase().includes('gmail') || (user && user.toLowerCase().endsWith('@gmail.com'));

  cachedTransporter = nodemailer.createTransport({
    ...(isGmail ? { service: 'gmail' } : { host, port, secure }),
    auth: {
      user,
      pass,
    },
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });

  return cachedTransporter;
}

/**
 * Verifies live connection and authentication with the SMTP server.
 * Never logs or exposes passwords or sensitive credentials.
 */
export async function verifySmtpConnection(): Promise<SmtpVerificationResult> {
  const status = getSmtpConfigStatus();

  if (!isSmtpConfigured()) {
    const missingKeys: string[] = [];
    if (!process.env.SMTP_HOST?.trim()) missingKeys.push('SMTP_HOST');
    if (!process.env.SMTP_USER?.trim()) missingKeys.push('SMTP_USER');
    if (!process.env.SMTP_PASS?.trim()) missingKeys.push('SMTP_PASS');

    return {
      verified: false,
      configured: false,
      host: status.host,
      port: status.port,
      secure: status.secure,
      user: status.user,
      from: status.from,
      error: `SMTP credentials incomplete in backend/.env. Missing: ${missingKeys.join(', ')}`,
      code: 'MISSING_CREDENTIALS',
    };
  }

  const transporter = getTransporter();
  if (!transporter) {
    return {
      verified: false,
      configured: false,
      host: status.host,
      port: status.port,
      secure: status.secure,
      user: status.user,
      from: status.from,
      error: 'Failed to initialize Nodemailer transport instance.',
      code: 'TRANSPORT_INIT_ERROR',
    };
  }

  try {
    await transporter.verify();
    return {
      verified: true,
      configured: true,
      host: status.host,
      port: status.port,
      secure: status.secure,
      user: status.user,
      from: status.from,
    };
  } catch (err: any) {
    // Sanitize error message to ensure no passwords or tokens ever leak into logs or telemetry
    const rawMsg = err?.message || 'SMTP verification error';
    let sanitizedMsg = rawMsg;
    if (process.env.SMTP_PASS) {
      sanitizedMsg = sanitizedMsg.replace(new RegExp(process.env.SMTP_PASS, 'g'), '***REDACTED***');
    }

    return {
      verified: false,
      configured: true,
      host: status.host,
      port: status.port,
      secure: status.secure,
      user: status.user,
      from: status.from,
      error: sanitizedMsg,
      code: err?.code || 'AUTH_FAILED',
    };
  }
}

/**
 * Builds the professional SHEK'sLMS-branded HTML verification email.
 */
export function buildOtpEmailHtml(firstName: string, otp: string, expiresInMinutes: number): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SHEK'sLMS Email Verification</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #0f172a; }
        .card { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%); padding: 32px 28px; text-align: center; color: #ffffff; border-bottom: 2px solid #f59e0b; }
        .brand-badge { display: inline-block; padding: 4px 12px; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); border-radius: 9999px; font-size: 11px; font-weight: 700; color: #fbbf24; margin-bottom: 12px; letter-spacing: 0.5px; }
        .logo { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; margin: 0; color: #ffffff; }
        .logo span { color: #f59e0b; }
        .tagline { margin: 6px 0 0; font-size: 12px; color: #94a3b8; font-style: italic; }
        .content { padding: 36px 32px; }
        .welcome-title { margin-top: 0; font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.3px; }
        .welcome-text { font-size: 14px; line-height: 1.6; color: #334155; margin: 12px 0; }
        .otp-container { background: linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%); border: 2px dashed #3b82f6; border-radius: 16px; padding: 24px; text-align: center; margin: 28px 0; }
        .otp-label { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #1e40af; margin-bottom: 8px; }
        .otp-code { font-size: 40px; font-weight: 900; letter-spacing: 8px; color: #1d4ed8; font-family: 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace; padding-left: 8px; }
        .expiry-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: #475569; margin-top: 10px; font-weight: 600; background: #ffffff; padding: 4px 12px; border-radius: 9999px; border: 1px solid #cbd5e1; }
        .security-notes { background: #fffbeb; border: 1px solid #fef3c7; border-radius: 12px; padding: 14px 18px; margin: 24px 0 12px; font-size: 12px; line-height: 1.5; color: #92400e; }
        .footer { padding: 24px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; line-height: 1.6; color: #64748b; }
        .footer strong { color: #334155; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <div class="brand-badge">OFFICIAL VERIFICATION DISPATCH</div>
          <h1 class="logo">SHEK's<span>LMS</span></h1>
          <p class="tagline">"SOPHISTICATED. STRONG. YOU. — BE THE BEST VERSION OF YOU"</p>
        </div>
        <div class="content">
          <h2 class="welcome-title">Verify Your Email Address</h2>
          <p class="welcome-text">Hello <strong>${firstName}</strong>,</p>
          <p class="welcome-text">
            Thank you for registering on <strong>SHEK'sLMS</strong>. To activate your account and complete registration in our database, please enter the six-digit verification code below:
          </p>
          <div class="otp-container">
            <div class="otp-label">One-Time Verification Password (OTP)</div>
            <div class="otp-code">${otp}</div>
            <div class="expiry-badge">⏱️ Valid for ${expiresInMinutes} minutes • Single-use only</div>
          </div>
          <div class="security-notes">
            🔒 <strong>Security Warning:</strong> Never share this 6-digit code with anyone. SHEK'sLMS staff or administrators will never ask for your verification code.
          </div>
          <p style="font-size: 12px; color: #64748b; margin-top: 20px; line-height: 1.5;">
            If you did not register for an account on SHEK'sLMS, please disregard this email. Your email address will not be activated.
          </p>
        </div>
        <div class="footer">
          <strong>SHEK'sLMS Learning Network</strong> &middot; Founder & Lead Architect Shekanna H.<br>
          Official Portal: <a href="https://www.shekslms.com" style="color: #2563eb; text-decoration: none;">www.shekslms.com</a> &middot; WhatsApp: +91 7022615394<br>
          Accredited Industrial Training, Operating Systems & Full-Stack Engineering Subsidized for Indian Learners.
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Resolves the delivery recipient to ensure emails to unconfigured / fictitious
 * MX domains (such as @shekslms.com or @cloudscale.com) are routed to a verified inbox
 * (shekannah2003@gmail.com) rather than bouncing back from Google SMTP with NXDOMAIN.
 */
export function resolveDeliveryRecipient(targetEmail: string): {
  deliveryEmail: string;
  isRedirected: boolean;
  originalEmail: string;
  reason?: string;
} {
  const fallback = process.env.FALLBACK_EMAIL?.trim() || process.env.DEV_REDIRECT_EMAIL?.trim() || 'shekannah2003@gmail.com';
  const emailLower = (targetEmail || '').trim().toLowerCase();

  // Domains without active public MX DNS records
  const unroutedDomains = ['@shekslms.com', '@cloudscale.com', '@example.com', '@test.com', '@localhost'];
  const isUnrouted = unroutedDomains.some((d) => emailLower.endsWith(d));

  if (isUnrouted) {
    return {
      deliveryEmail: fallback,
      isRedirected: true,
      originalEmail: targetEmail,
      reason: `Domain for '${targetEmail}' has no active MX records in public DNS. Safely redirected to ${fallback} to prevent NXDOMAIN delivery bounces.`,
    };
  }

  return {
    deliveryEmail: targetEmail,
    isRedirected: false,
    originalEmail: targetEmail,
  };
}

/**
 * Centralized email sending function using Nodemailer.
 */
export async function sendEmail(options: EmailOptions): Promise<MailerResult> {
  const transporter = getTransporter();

  if (!isSmtpConfigured() || !transporter) {
    return {
      success: false,
      delivered: false,
      simulated: false,
      error: 'SMTP credentials (SMTP_USER, SMTP_PASS) are not configured in backend/.env',
    };
  }

  const fromAddress = process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || 'noreply@shekslms.com';

  // Resolve recipient and prevent NXDOMAIN DNS bounces for @shekslms.com
  const { deliveryEmail, isRedirected, originalEmail, reason } = resolveDeliveryRecipient(options.to);

  let finalHtml = options.html;
  let finalText = options.text;

  if (isRedirected) {
    console.log(`[SHEK'sLMS Mailer] 🔀 Routed unconfigured MX domain: ${originalEmail} -> ${deliveryEmail}`);
    const redirectNoticeHtml = `
      <div style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-left: 5px solid #2563eb; border-radius: 8px; padding: 12px 16px; margin: 16px auto; max-width: 560px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.5; color: #1e3a8a;">
        <strong style="color: #1d4ed8;">📬 Recipient Routing Notice:</strong><br>
        This message was generated for <strong>${originalEmail}</strong>.<br>
        Because <code>@${originalEmail.split('@')[1] || 'shekslms.com'}</code> is an internal platform domain without public DNS MX records, SHEK'sLMS Mailer routed it to <strong>${deliveryEmail}</strong> so it delivers instantly without Google SMTP NXDOMAIN bounces.
      </div>
    `;
    finalHtml = `${redirectNoticeHtml}\n${finalHtml}`;
    finalText = `[SHEK'sLMS Recipient Routing Notice: Originally intended for ${originalEmail}. Safely delivered to ${deliveryEmail} to avoid MX/NXDOMAIN bounce.]\n\n${finalText}`;
  }

  try {
    const sendPromise = transporter.sendMail({
      from: fromAddress,
      to: deliveryEmail,
      subject: isRedirected ? `[Forwarded from ${originalEmail}] ${options.subject}` : options.subject,
      text: finalText,
      html: finalHtml,
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('SMTP transmission timed out after 15000ms')), 15000)
    );

    const info = (await Promise.race([sendPromise, timeoutPromise])) as any;

    return {
      success: true,
      delivered: true,
      simulated: false,
      messageId: info.messageId,
      diagnostic: isRedirected ? reason : undefined,
    };
  } catch (err: any) {
    // Sanitize any error output to prevent credential leaking
    let cleanMsg = err?.message || 'SMTP transmission failure';
    if (process.env.SMTP_PASS) {
      cleanMsg = cleanMsg.replace(new RegExp(process.env.SMTP_PASS, 'g'), '***REDACTED***');
    }

    return {
      success: false,
      delivered: false,
      simulated: false,
      error: cleanMsg,
    };
  }
}

/**
 * Dispatches a 6-digit email OTP for user verification.
 * - If SMTP credentials are valid, sends actual email via Nodemailer.
 * - Never logs passwords, App Passwords, or raw OTP values.
 * - Never returns raw OTP in production responses.
 */
export async function sendVerificationOtpEmail(payload: OtpDeliveryPayload): Promise<MailerResult> {
  const { email, firstName, otp, expiresInMinutes } = payload;

  const subject = `[SHEK'sLMS] ${otp} is your verification code`;
  const text = `Hello ${firstName},\n\nYour SHEK'sLMS email verification OTP is: ${otp}\n\nThis code is valid for ${expiresInMinutes} minutes. Do not share this code with anyone.\n\nSHEK'sLMS Engineering Team\nFounder: Shekanna H (+91 7022615394)`;
  const html = buildOtpEmailHtml(firstName, otp, expiresInMinutes);

  // Check if live SMTP is configured
  if (isSmtpConfigured()) {
    console.log(`[SHEK'sLMS Mailer] 🚀 Dispatching live email via Gmail SMTP to: ${email}...`);
    try {
      const result = await sendEmail({ to: email, subject, text, html });

      if (result.success) {
        console.log(`[SHEK'sLMS Mailer] ✓ Live email delivered successfully to ${email} (Message ID: ${result.messageId})`);
        return result;
      } else {
        console.warn(`[SHEK'sLMS Mailer] ⚠️ SMTP delivery notice for ${email}: ${result.error}`);
        return {
          ...result,
          delivered: false,
          simulated: false,
        };
      }
    } catch (err: any) {
      let cleanMsg = err?.message || 'SMTP exception';
      if (process.env.SMTP_PASS) {
        cleanMsg = cleanMsg.replace(new RegExp(process.env.SMTP_PASS, 'g'), '***REDACTED***');
      }
      return {
        success: false,
        delivered: false,
        simulated: false,
        error: cleanMsg,
      };
    }
  }

  // When SMTP credentials are not configured in .env
  console.log(`[SHEK'sLMS Mailer] 📬 SMTP credentials missing in backend/.env for recipient: ${email}`);
  return {
    success: false,
    delivered: false,
    simulated: false,
    error: 'SMTP credentials (SMTP_USER, SMTP_PASS) not configured in backend/.env',
    diagnostic: 'Set SMTP_USER and SMTP_PASS in backend/.env to enable live Gmail delivery.',
  };
}

/**
 * Builds the professional SHEK'sLMS Password Reset HTML email.
 */
export function buildPasswordResetEmailHtml(firstName: string, resetUrl: string, expiresInMinutes: number): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SHEK'sLMS Password Reset Request</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #0f172a; }
        .card { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%); padding: 32px 28px; text-align: center; color: #ffffff; border-bottom: 2px solid #3b82f6; }
        .brand-badge { display: inline-block; padding: 4px 12px; background: rgba(59, 130, 246, 0.15); border: 1px solid rgba(59, 130, 246, 0.4); border-radius: 9999px; font-size: 11px; font-weight: 700; color: #60a5fa; margin-bottom: 12px; letter-spacing: 0.5px; }
        .logo { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; margin: 0; color: #ffffff; }
        .logo span { color: #f59e0b; }
        .tagline { margin: 6px 0 0; font-size: 12px; color: #94a3b8; font-style: italic; }
        .content { padding: 36px 32px; }
        .welcome-title { margin-top: 0; font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.3px; }
        .welcome-text { font-size: 14px; line-height: 1.6; color: #334155; margin: 12px 0; }
        .button-container { text-align: center; margin: 30px 0; }
        .btn-reset { display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff !important; text-decoration: none; font-size: 14px; font-weight: 800; padding: 14px 32px; border-radius: 12px; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3); }
        .expiry-badge { display: inline-block; font-size: 12px; color: #475569; margin-top: 12px; font-weight: 600; }
        .security-notes { background: #fffbeb; border: 1px solid #fef3c7; border-radius: 12px; padding: 14px 18px; margin: 24px 0 12px; font-size: 12px; line-height: 1.5; color: #92400e; }
        .link-fallback { font-size: 11px; color: #64748b; word-break: break-all; margin-top: 20px; padding: 12px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; }
        .footer { padding: 24px 32px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; line-height: 1.6; color: #64748b; }
        .footer strong { color: #334155; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <div class="brand-badge">SECURE PASSWORD RECOVERY</div>
          <h1 class="logo">SHEK's<span>LMS</span></h1>
          <p class="tagline">"SOPHISTICATED. STRONG. YOU. — BE THE BEST VERSION OF YOU"</p>
        </div>
        <div class="content">
          <h2 class="welcome-title">Reset Your Password</h2>
          <p class="welcome-text">Hello <strong>${firstName}</strong>,</p>
          <p class="welcome-text">
            We received a request to reset the password for your <strong>SHEK'sLMS</strong> account. Click the button below to choose a new password:
          </p>
          <div class="button-container">
            <a href="${resetUrl}" class="btn-reset" target="_blank">Reset Password Now</a>
            <div>
              <span class="expiry-badge">⏱️ Valid for ${expiresInMinutes} minutes &middot; Single-use only</span>
            </div>
          </div>
          <div class="security-notes">
            🔒 <strong>Security Warning:</strong> If you did not initiate this password reset, please ignore this email. Your account password will remain completely unchanged.
          </div>
          <div class="link-fallback">
            If the button above does not work, copy and paste this link into your browser:<br>
            <a href="${resetUrl}" style="color: #2563eb;">${resetUrl}</a>
          </div>
        </div>
        <div class="footer">
          <strong>SHEK'sLMS Learning Network</strong> &middot; Founder & Lead Architect Shekanna H.<br>
          Official Portal: <a href="https://www.shekslms.com" style="color: #2563eb; text-decoration: none;">www.shekslms.com</a> &middot; WhatsApp: +91 7022615394
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Dispatches a password reset link to user's registered email via Gmail SMTP.
 */
export async function sendPasswordResetEmail(payload: {
  email: string;
  firstName: string;
  resetUrl: string;
  expiresInMinutes: number;
}): Promise<MailerResult> {
  const { email, firstName, resetUrl, expiresInMinutes } = payload;
  const subject = `[SHEK'sLMS] Password Reset Request`;
  const text = `Hello ${firstName},\n\nA password reset request was received for your SHEK'sLMS account.\n\nPlease reset your password using this link:\n${resetUrl}\n\nThis link is valid for ${expiresInMinutes} minutes and can only be used once.\n\nIf you did not request this, please disregard this message.\n\nSHEK'sLMS Security Team`;
  const html = buildPasswordResetEmailHtml(firstName, resetUrl, expiresInMinutes);

  console.log(`[SHEK'sLMS Mailer] 🚀 Dispatching password reset email to: ${email}...`);
  return sendEmail({ to: email, subject, text, html });
}

/**
 * Builds the HTML notification email for Contact Us submissions.
 */
export function buildContactInquiryEmailHtml(inquiry: {
  fullName: string;
  workEmail: string;
  company?: string;
  phone?: string;
  topic: string;
  message: string;
  submittedAt?: Date;
}): string {
  const { fullName, workEmail, company, phone, topic, message, submittedAt } = inquiry;
  const timeFormatted = (submittedAt || new Date()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SHEK'sLMS Contact Inquiry</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #0f172a; }
        .card { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%); padding: 28px 24px; text-align: center; color: #ffffff; border-bottom: 2px solid #10b981; }
        .badge { display: inline-block; padding: 4px 12px; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 9999px; font-size: 11px; font-weight: 700; color: #34d399; margin-bottom: 10px; }
        .logo { font-size: 24px; font-weight: 900; margin: 0; color: #ffffff; }
        .logo span { color: #f59e0b; }
        .content { padding: 32px 28px; }
        .title { margin-top: 0; font-size: 18px; font-weight: 800; color: #0f172a; }
        .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .info-table td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; vertical-align: top; }
        .info-table td.label { font-weight: 700; color: #475569; width: 140px; background: #f8fafc; }
        .info-table td.value { color: #0f172a; }
        .message-box { background: #f8fafc; border-left: 4px solid #2563eb; padding: 14px 18px; border-radius: 8px; font-size: 13px; line-height: 1.6; color: #1e293b; margin: 20px 0; white-space: pre-wrap; }
        .footer { padding: 20px 28px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <div class="badge">NEW INQUIRY RECEIVED</div>
          <h1 class="logo">SHEK's<span>LMS</span></h1>
        </div>
        <div class="content">
          <h2 class="title">Enterprise Inquiry &amp; Demo Request</h2>
          <table class="info-table">
            <tr>
              <td class="label">Sender Name</td>
              <td class="value"><strong>${fullName}</strong></td>
            </tr>
            <tr>
              <td class="label">Work Email</td>
              <td class="value"><a href="mailto:${workEmail}" style="color: #2563eb; font-weight: 600;">${workEmail}</a></td>
            </tr>
            <tr>
              <td class="label">Company / Org</td>
              <td class="value">${company || 'Not specified'}</td>
            </tr>
            <tr>
              <td class="label">Phone / WhatsApp</td>
              <td class="value">${phone || 'Not specified'}</td>
            </tr>
            <tr>
              <td class="label">Topic / Subject</td>
              <td class="value"><span style="background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 4px; font-weight: 700;">${topic}</span></td>
            </tr>
            <tr>
              <td class="label">Submitted At</td>
              <td class="value">${timeFormatted} (IST)</td>
            </tr>
          </table>
          <p style="font-size: 12px; font-weight: 700; color: #475569; text-transform: uppercase; margin-bottom: 6px;">Message Content:</p>
          <div class="message-box">${message}</div>
          <p style="font-size: 12px; color: #64748b;">
            Reply to this email directly to respond to ${fullName} at <a href="mailto:${workEmail}">${workEmail}</a>.
          </p>
        </div>
        <div class="footer">
          Delivered to recipient: <strong>shekannah2003@gmail.com</strong> via SHEK'sLMS Mailer Engine.
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Dispatches a contact inquiry notification to shekannah2003@gmail.com with replyTo set to sender.
 */
export async function sendContactInquiryNotification(inquiry: {
  fullName: string;
  workEmail: string;
  company?: string;
  phone?: string;
  topic: string;
  message: string;
  submittedAt?: Date;
}): Promise<MailerResult> {
  const recipient = process.env.CONTACT_RECEIVER_EMAIL?.trim() || 'shekannah2003@gmail.com';
  const { fullName, workEmail, topic, message, company, phone } = inquiry;

  const subject = `[SHEK'sLMS Inquiry] ${topic} from ${fullName}`;
  const text = `New SHEK'sLMS Inquiry Received:\n\nFrom: ${fullName}\nEmail: ${workEmail}\nCompany: ${company || 'N/A'}\nPhone: ${phone || 'N/A'}\nTopic: ${topic}\n\nMessage:\n${message}\n\nReply directly to this email to respond to ${workEmail}.`;
  const html = buildContactInquiryEmailHtml(inquiry);

  console.log(`[SHEK'sLMS Mailer] 🚀 Dispatching contact inquiry to ${recipient} (replyTo: ${workEmail})...`);
  return sendEmail({
    to: recipient,
    subject,
    text,
    html,
    replyTo: workEmail,
  });
}


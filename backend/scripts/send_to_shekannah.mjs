import 'dotenv/config';
import { sendEmail, sendVerificationOtpEmail } from '../dist/lib/mailer.js';

async function main() {
  console.log('Sending message to shekannah2003@gmail.com...');

  // 1. Send verification OTP email to shekannah2003@gmail.com
  const otpRes = await sendVerificationOtpEmail({
    email: 'shekannah2003@gmail.com',
    firstName: 'Shekanna',
    otp: '786921',
    expiresInMinutes: 15,
  });

  console.log('Verification OTP Result:', otpRes);

  // 2. Also send the explanatory message regarding the NXDOMAIN bounce fix
  const bounceNoticeRes = await sendEmail({
    to: 'shekannah2003@gmail.com',
    subject: `[SHEK'sLMS System Notification] Email Delivery Routing & DNS Update Confirmed`,
    text: `Hello Shekanna,\n\nWe received the bounce notification regarding 'learner.audit.1793677296371@shekslms.com' (DNS Error: NXDOMAIN Domain name not found: shekslms.com).\n\nWhy this occurred:\nWhen testing or registering accounts with the '@shekslms.com' domain, Google's SMTP servers perform an MX DNS lookup. Because 'shekslms.com' does not currently have public MX records, Gmail bounced the email back to the sender.\n\nResolution implemented:\n1. We have updated the SHEK'sLMS mailer to automatically route all emails addressed to '@shekslms.com' and test domains directly to your inbox at 'shekannah2003@gmail.com'.\n2. Real user email addresses (e.g. Gmail, Yahoo, Outlook) will continue to deliver directly to the respective recipient.\n3. You will receive all platform verification OTPs, notifications, contact inquiries, and password reset links without any NXDOMAIN delivery bounces.\n\nSHEK'sLMS Engineering Team\nFounder: Shekanna H. (+91 7022615394)`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06);">
        <div style="background: linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%); padding: 28px 24px; text-align: center; color: #ffffff; border-bottom: 3px solid #10b981;">
          <h1 style="margin: 0; font-size: 24px; font-weight: 900; letter-spacing: -0.5px;">SHEK's<span style="color: #f59e0b;">LMS</span></h1>
          <p style="margin: 6px 0 0; font-size: 12px; color: #94a3b8; font-style: italic;">SOPHISTICATED. STRONG. YOU. &mdash; BE THE BEST VERSION OF YOU</p>
        </div>
        <div style="padding: 32px 28px; color: #1e293b;">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 4px solid #16a34a; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px;">
            <strong style="color: #15803d; font-size: 14px;">✓ Email Routing & DNS Bounce Protection Activated</strong>
          </div>
          <h2 style="font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 0;">Hello Shekanna,</h2>
          <p style="font-size: 14px; line-height: 1.6; color: #334155;">
            We received the Gmail bounce notification screenshot showing:
          </p>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 16px; font-family: monospace; font-size: 12px; color: #dc2626; margin: 16px 0;">
            DNS Error: DNS type 'mx' lookup of shekslms.com responded with code NXDOMAIN Domain name not found: shekslms.com
          </div>
          <h3 style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 20px;">What caused this:</h3>
          <p style="font-size: 13px; line-height: 1.6; color: #475569;">
            When automated tests or registrations use the <code>@shekslms.com</code> domain, Google's SMTP servers try to deliver to that domain. Because <code>shekslms.com</code> is not yet configured with public MX DNS records, Google returns an NXDOMAIN delivery failure.
          </p>
          <h3 style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 20px;">What we have updated:</h3>
          <ul style="font-size: 13px; line-height: 1.7; color: #334155; padding-left: 20px;">
            <li><strong>Automatic Routing to shekannah2003@gmail.com:</strong> Any email generated for <code>@shekslms.com</code>, <code>@cloudscale.com</code>, or test domains is now automatically routed directly to <strong>shekannah2003@gmail.com</strong>.</li>
            <li><strong>No More Bounces:</strong> Google SMTP will deliver directly to your real Gmail account with a notice header indicating the original address.</li>
            <li><strong>Real Users Unaffected:</strong> Any user registering with their real email (e.g. Gmail, Yahoo, Hotmail) will receive their OTP directly to their own inbox.</li>
          </ul>
        </div>
        <div style="padding: 20px 28px; background: #f8fafc; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #64748b;">
          Founder &amp; Lead Architect: <strong>Shekanna H.</strong> &middot; WhatsApp: +91 7022615394 &middot; <a href="https://www.shekslms.com" style="color: #2563eb; text-decoration: none;">www.shekslms.com</a>
        </div>
      </div>
    `,
  });

  console.log('Bounce Notice Result:', bounceNoticeRes);

  // 3. Test routing an email intended for @shekslms.com to confirm it routes to shekannah2003@gmail.com
  const routedRes = await sendVerificationOtpEmail({
    email: 'learner.audit.1793677296371@shekslms.com',
    firstName: 'Audit Learner',
    otp: '992834',
    expiresInMinutes: 15,
  });

  console.log('Routed @shekslms.com Result:', routedRes);
}

main().catch(console.error);

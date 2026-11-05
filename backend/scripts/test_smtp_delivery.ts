import 'dotenv/config';
import {
  verifySmtpConnection,
  getSmtpConfigStatus,
  sendVerificationOtpEmail,
  isSmtpConfigured,
} from '../src/lib/mailer.js';

async function runSmtpVerification() {
  console.log('================================================================');
  console.log("  SHEK'sLMS – Gmail SMTP Verification & Delivery Test");
  console.log('================================================================');

  const configStatus = getSmtpConfigStatus();
  console.log('\n[1] Current Configuration Telemetry:');
  console.log(`  • Configured: ${configStatus.configured ? 'YES' : 'NO'}`);
  console.log(`  • SMTP Host:  ${configStatus.host}`);
  console.log(`  • SMTP Port:  ${configStatus.port}`);
  console.log(`  • Secure TLS: ${configStatus.secure}`);
  console.log(`  • Username:   ${configStatus.user}`);
  console.log(`  • From:       ${configStatus.from}`);

  if (!isSmtpConfigured()) {
    console.log('\n[2] Status: ⚠️ SMTP Credentials Incomplete in backend/.env');
    console.log('  To enable live Gmail delivery, please configure:');
    console.log('    SMTP_HOST="smtp.gmail.com"');
    console.log('    SMTP_PORT=465');
    console.log('    SMTP_SECURE=true');
    console.log('    SMTP_USER="hhusenappa112@gmail.com"');
    console.log('    SMTP_PASS="<16-character-google-app-password>"');
    console.log('    EMAIL_FROM="\\"SHEK\'sLMS\\" <hhusenappa112@gmail.com>"');
    console.log('\n  How to generate a Google App Password:');
    console.log('    1. Go to Google Account -> Security -> 2-Step Verification');
    console.log('    2. At the bottom, select "App passwords"');
    console.log('    3. Name it "SHEKsLMS" and click "Create"');
    console.log('    4. Paste the 16-character code into SMTP_PASS in backend/.env');
    console.log('\n================================================================');
    return;
  }

  console.log('\n[2] Verifying SMTP Server Connection & Handshake...');
  const verification = await verifySmtpConnection();

  if (verification.verified) {
    console.log('  ✓ SUCCESS: SMTP server handshake & authentication verified!');
    console.log(`  Connected securely to ${verification.host}:${verification.port}`);

    // Send actual test OTP email to registered address
    const targetEmail = process.env.SMTP_USER?.trim() || 'hhusenappa112@gmail.com';
    console.log(`\n[3] Testing Live 6-Digit Email OTP Dispatch to: ${targetEmail}...`);

    const result = await sendVerificationOtpEmail({
      email: targetEmail,
      firstName: 'Husenappa',
      otp: '782941',
      expiresInMinutes: 5,
    });

    if (result.success && result.delivered) {
      console.log(`  ✓ SUCCESS: Verification email delivered to ${targetEmail}!`);
      console.log(`  Message ID: ${result.messageId}`);
      console.log('  Check your Gmail inbox/spam folder for "[SHEK\'sLMS] 782941 is your verification code".');
    } else {
      console.error(`  ✗ DELIVERY FAILED: ${result.error}`);
    }
  } else {
    console.error(`  ✗ SMTP VERIFICATION FAILED: ${verification.error}`);
    console.error(`  Error Code: ${verification.code}`);
    if (verification.error?.includes('535') || verification.error?.includes('BadCredentials') || verification.error?.includes('Username and Password not accepted')) {
      console.log('\n  Fix for Gmail 535 Bad Credentials:');
      console.log('  Gmail requires a 16-character "App Password", not your personal account password.');
      console.log('  1. Enable 2-Factor Authentication on your Google Account.');
      console.log('  2. Visit https://myaccount.google.com/apppasswords');
      console.log('  3. Create an App Password for "SHEK\'sLMS".');
      console.log('  4. Set SMTP_PASS in backend/.env to the 16-character password without spaces.');
    }
  }

  console.log('\n================================================================');
}

runSmtpVerification().catch(console.error);

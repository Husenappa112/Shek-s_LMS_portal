import {
  connectMongoDB,
  seedDefaultData,
  getUserEnrollments,
  updateLessonProgressInDb,
} from '../src/lib/mongodb';
import { sendVerificationOtpEmail } from '../src/lib/mailer';

async function runTests() {
  console.log('--- SHEK\'sLMS AUTOMATED REGISTRATION & PROGRESS PERSISTENCE TEST ---');

  // 1. Initialize MongoDB connection
  await connectMongoDB();
  console.log('✓ Database initialized');

  // 2. Test course progress save for Software Testing & QA Automation (course-qa-automation)
  console.log('\nTesting lesson progress update (1 of 2 lessons completed in course-qa-automation)...');
  const email = 'hhusenappa112@gmail.com';
  const updated = await updateLessonProgressInDb(
    email,
    'course-qa-automation',
    'les-qa-1',
    true,
    2,
    'Software Testing & QA Automation (Selenium, Cypress, Playwright & API)'
  );

  console.log('Updated enrollment result:', {
    courseId: updated.courseId,
    progress: updated.progress,
    completedLessons: updated.completedLessons,
    status: updated.status,
  });

  if (updated.progress !== 50) {
    throw new Error(`Expected progress 50% but got ${updated.progress}%`);
  }
  if (!updated.completedLessons.includes('les-qa-1')) {
    throw new Error(`Expected completedLessons to include 'les-qa-1'`);
  }
  console.log('✓ Progress calculated correctly as 50% for 1 of 2 lessons');

  // 3. Test getUserEnrollments
  console.log('\nTesting getUserEnrollments retrieval on login...');
  const enrollments = await getUserEnrollments(email);
  const qaEnr = enrollments.find((e) => e.courseId === 'course-qa-automation');
  if (!qaEnr || qaEnr.progress !== 50) {
    throw new Error(`Failed to retrieve course-qa-automation with 50% progress. Got: ${JSON.stringify(qaEnr)}`);
  }
  console.log('✓ Successfully retrieved course-qa-automation with 50% progress on login');

  // 4. Test server reboot simulation: seedDefaultData() should NOT overwrite completed progress
  console.log('\nTesting server reboot simulation (seedDefaultData)...');
  await seedDefaultData();
  const enrollmentsAfterReboot = await getUserEnrollments(email);
  const qaEnrAfterReboot = enrollmentsAfterReboot.find((e) => e.courseId === 'course-qa-automation');
  if (!qaEnrAfterReboot || qaEnrAfterReboot.progress !== 50) {
    throw new Error(`Server reboot (seedDefaultData) wiped progress! Got: ${JSON.stringify(qaEnrAfterReboot)}`);
  }
  console.log('✓ Server reload preserved student progress at 50% without resetting to 0%');

  // 5. Test email verification timeout non-blocking behavior
  console.log('\nTesting non-blocking email dispatch timeout...');
  const start = Date.now();
  const mailerRes = await sendVerificationOtpEmail({
    email: 'unreachable.test@example.com',
    firstName: 'TestUser',
    otp: '123456',
    expiresInMinutes: 5,
  });
  const duration = Date.now() - start;
  console.log(`Mailer response returned in ${duration}ms:`, {
    success: mailerRes.success,
    delivered: mailerRes.delivered,
    simulated: mailerRes.simulated,
    error: mailerRes.error,
  });

  if (duration > 4000) {
    throw new Error(`Email dispatch took ${duration}ms, exceeding the 4000ms safety timeout!`);
  }
  console.log(`✓ Email dispatch safely bounded at ${duration}ms (never hangs registration)`);

  console.log('\n🎉 ALL TESTS PASSED SUCCESSFULLY! (100% Reliability)');
  process.exit(0);
}

runTests().catch((err) => {
  console.error('\n❌ TEST FAILED:', err);
  process.exit(1);
});

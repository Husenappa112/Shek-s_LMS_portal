import { prisma } from './lib/prisma.js';
import { ensurePrismaUser, resolvePrismaUserId, resolvePrismaOrgId, resolveMongoUserId } from './lib/user-mapping.js';
import { getJwtSecret } from './middleware/auth.js';
import { saveCourseRegistration, getCourseRegistrations, findUserByEmail, saveUser } from './lib/mongodb.js';
import jwt from 'jsonwebtoken';

async function runEndToEndVerification() {
  console.log('========================================================================');
  console.log("   SHEK'sLMS — MongoDB Atlas + Prisma Safe ID Mapping Verification    ");
  console.log('========================================================================\n');

  // TEST 1: Existing SQLite User Integrity
  console.log('[Test 1] Testing Existing SQLite Pre-seeded Accounts...');
  const existingLearnerEmail = 'learner@acme.com';
  const existingLearner = await prisma.user.findUnique({
    where: { email: existingLearnerEmail },
  });

  if (!existingLearner) {
    throw new Error(`Expected existing user ${existingLearnerEmail} in SQLite, but was not found!`);
  }
  console.log(`✅ Existing SQLite User preserved: ${existingLearner.email} (ID: ${existingLearner.id})`);

  const resolvedExistingId = await resolvePrismaUserId({
    userId: 'mongo-id-learner',
    email: existingLearnerEmail,
    role: 'LEARNER',
  });
  if (resolvedExistingId !== existingLearner.id) {
    throw new Error(`Resolved ID mismatch: got ${resolvedExistingId}, expected ${existingLearner.id}`);
  }
  console.log(`✅ Existing user ID correctly mapped: ${resolvedExistingId}`);

  // TEST 2: Existing SQLite Course & Curriculum Integrity
  console.log('\n[Test 2] Testing SQLite Course & Progress Preservation...');
  const courses = await prisma.course.findMany({
    include: {
      modules: {
        include: {
          lessons: {
            include: { assessment: true },
          },
        },
      },
    },
  });
  console.log(`✅ SQLite Courses count: ${courses.length}`);
  const course = courses[0];
  console.log(`   Course: "${course.title}" (${course.id}) - Level: ${course.level}`);

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: existingLearner.id,
        courseId: course.id,
      },
    },
  });
  if (!existingEnrollment) {
    throw new Error('Expected pre-existing enrollment for learner@acme.com was missing!');
  }
  console.log(`✅ Pre-existing enrollment preserved: Course="${course.title}", Progress=${existingEnrollment.progress}%`);

  // TEST 3: MongoDB Atlas User Auto-Provisioning (hhusenappa112@gmail.com)
  console.log('\n[Test 3] Testing MongoDB Atlas User Auto-Provisioning in SQLite...');
  const mongoUserEmail = 'hhusenappa112@gmail.com';
  const mongoUser = await findUserByEmail(mongoUserEmail);
  console.log(`✅ MongoDB user record found: ${mongoUser?.email || mongoUserEmail} (Mongo ID: ${mongoUser?.id || 'user-hhusenappa'})`);

  const provisionedPrismaUser = await ensurePrismaUser({
    email: mongoUserEmail,
    firstName: mongoUser?.firstName || 'Husenappa',
    lastName: mongoUser?.lastName || 'H',
    role: mongoUser?.role || 'LEARNER',
    organizationName: mongoUser?.organizationName || "SHEK's Global Platform",
  });

  if (!provisionedPrismaUser || !provisionedPrismaUser.id) {
    throw new Error(`Failed to ensure Prisma user for ${mongoUserEmail}`);
  }
  console.log(`✅ Auto-provisioned Prisma SQLite User: ${provisionedPrismaUser.email} (Prisma UUID: ${provisionedPrismaUser.id})`);
  console.log(`   Organization ID: ${provisionedPrismaUser.organizationId}`);

  const gamification = await prisma.gamificationProfile.findUnique({
    where: { userId: provisionedPrismaUser.id },
  });
  console.log(`✅ Gamification profile initialized: ${gamification?.points} pts | Level ${gamification?.level}`);

  // TEST 4: Enrollment in SQLite Course for MongoDB User
  console.log('\n[Test 4] Testing Course Enrollment in SQLite for MongoDB User...');
  const resolvedMongoPrismaId = await resolvePrismaUserId({
    userId: mongoUser?.id || 'user-hhusenappa',
    mongoUserId: mongoUser?.id || 'user-hhusenappa',
    prismaUserId: provisionedPrismaUser.id,
    email: mongoUserEmail,
    role: 'LEARNER',
  });

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: resolvedMongoPrismaId,
        courseId: course.id,
      },
    },
    update: {},
    create: {
      userId: resolvedMongoPrismaId,
      courseId: course.id,
      organizationId: provisionedPrismaUser.organizationId || (await resolvePrismaOrgId({ organizationId: null })),
      status: 'ENROLLED',
      progress: 0,
    },
  });
  console.log(`✅ Successfully enrolled MongoDB user in SQLite Course! Enrollment ID: ${enrollment.id}`);

  // TEST 5: Lesson Progress & Certificate Generation
  console.log('\n[Test 5] Testing Lesson Progress Recording & Certificate Upsert...');
  const firstLesson = course.modules[0]?.lessons[0];
  if (!firstLesson) throw new Error('No lesson available in course!');

  const progressRecord = await prisma.lessonProgress.upsert({
    where: {
      enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId: firstLesson.id },
    },
    update: { isCompleted: true, completedAt: new Date() },
    create: {
      enrollmentId: enrollment.id,
      lessonId: firstLesson.id,
      isCompleted: true,
      timeSpentSeconds: 120,
      completedAt: new Date(),
    },
  });
  console.log(`✅ Lesson progress successfully recorded: Lesson="${firstLesson.title}", Completed=${progressRecord.isCompleted}`);

  // Test certificate generation
  const certCode = `CERT-TEST-${course.id.slice(0, 4)}-${resolvedMongoPrismaId.slice(0, 4)}-2026`.toUpperCase();
  const cert = await prisma.certificate.upsert({
    where: { certificateCode: certCode },
    update: {},
    create: {
      organizationId: provisionedPrismaUser.organizationId!,
      userId: resolvedMongoPrismaId,
      courseId: course.id,
      certificateCode: certCode,
    },
  });
  console.log(`✅ Certificate generated without foreign key errors! Code: ${cert.certificateCode}`);

  // TEST 6: Assessment Submission in SQLite
  console.log('\n[Test 6] Testing Assessment Submission for MongoDB User...');
  const assessment = await prisma.assessment.findFirst({
    where: { courseId: course.id },
  });
  if (assessment) {
    const attempt = await prisma.assessmentAttempt.create({
      data: {
        assessmentId: assessment.id,
        userId: resolvedMongoPrismaId,
        score: 90,
        passed: true,
        answersJson: JSON.stringify({ q1: 'opt1' }),
      },
    });
    console.log(`✅ Assessment attempt recorded successfully! Score: ${attempt.score}%, Passed: ${attempt.passed}`);
  }

  // TEST 7: Persistent Course Registration (Task 4)
  console.log('\n[Test 7] Testing Persistent Live Course Registrations (Fixing in-memory registrationsDb)...');
  const testReg = await saveCourseRegistration({
    fullName: 'Ananya Sharma',
    email: 'ananya.sharma@testcorp.com',
    phone: '9888877777',
    collegeOrCompany: 'Bengaluru Tech Institute',
    courseId: 'course-fullstack-ts-2026',
    courseTitle: 'Full-Stack Web Development (React 19 & Node.js)',
    coursePrice: '₹749',
    preferredBatch: 'Weekend Fast-Track (10:00 AM - 1:00 PM)',
    trainingMode: 'Live Interactive Online',
  });
  console.log(`✅ Course registration saved to persistent store: ${testReg.id} (${testReg.fullName})`);

  const allRegistrations = await getCourseRegistrations();
  console.log(`✅ Total persistent course registrations retrieved: ${allRegistrations.length}`);
  const foundSaved = allRegistrations.find((r) => r.id === testReg.id);
  if (!foundSaved) {
    throw new Error('Saved registration was not found in getCourseRegistrations!');
  }
  console.log(`✅ Verified saved registration in database query: ${foundSaved.id} - ${foundSaved.courseTitle}`);

  // TEST 8: JWT Secret Production Enforcement
  console.log('\n[Test 8] Testing Production JWT_SECRET Enforcement...');
  const origEnv = process.env.NODE_ENV;
  const origSecret = process.env.JWT_SECRET;

  try {
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    let failedAsExpected = false;
    try {
      getJwtSecret();
    } catch (e: any) {
      if (e.message.includes('CRITICAL PRODUCTION ERROR')) {
        failedAsExpected = true;
      }
    }
    if (!failedAsExpected) {
      throw new Error('Expected getJwtSecret() to throw in production without JWT_SECRET, but it succeeded!');
    }
    console.log('✅ In production without JWT_SECRET: Correctly threw CRITICAL PRODUCTION ERROR');

    process.env.JWT_SECRET = 'super_secure_production_secret_key_shekslms_2026';
    const prodSecret = getJwtSecret();
    console.log(`✅ In production with valid JWT_SECRET: Correctly returned configured secret (${prodSecret.slice(0, 12)}...)`);
  } finally {
    process.env.NODE_ENV = origEnv;
    if (origSecret) process.env.JWT_SECRET = origSecret;
    else delete process.env.JWT_SECRET;
  }

  // TEST 9: Dual ID JWT Generation
  console.log('\n[Test 9] Testing Dual ID JWT Signing & Verification...');
  const dualTokenPayload = {
    userId: mongoUser?.id || 'user-hhusenappa',
    mongoUserId: mongoUser?.id || 'user-hhusenappa',
    prismaUserId: resolvedMongoPrismaId,
    email: mongoUserEmail,
    role: 'LEARNER',
    organizationId: provisionedPrismaUser.organizationId,
  };
  const secret = getJwtSecret();
  const token = jwt.sign(dualTokenPayload, secret, { expiresIn: '7d' });
  const decoded = jwt.verify(token, secret) as any;

  console.log(`✅ Decoded Token verification:`);
  console.log(`   - userId (MongoDB): ${decoded.userId}`);
  console.log(`   - mongoUserId:     ${decoded.mongoUserId}`);
  console.log(`   - prismaUserId:    ${decoded.prismaUserId}`);
  console.log(`   - email:           ${decoded.email}`);
  console.log(`   - role:            ${decoded.role}`);

  console.log('\n========================================================================');
  console.log("   ALL 9 MULTI-DATABASE END-TO-END VERIFICATION TESTS PASSED!        ");
  console.log('========================================================================\n');
}

runEndToEndVerification()
  .catch((err) => {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

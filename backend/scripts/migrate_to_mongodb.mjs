/**
 * SHEK'sLMS — Production MongoDB Migration Utility
 *
 * Migrates local persistent JSON store (backend/data/mongodb_store.json)
 * into a live standalone MongoDB daemon, Docker container, or MongoDB Atlas cluster.
 *
 * Usage:
 *   node scripts/migrate_to_mongodb.mjs [--dry-run] [--verify-only]
 *
 * Options:
 *   --dry-run      Validate source data and verify destination MongoDB connection
 *                  and record counts without performing any write operations.
 *                  Fails with exit code 1 if MongoDB is unreachable.
 *   --verify-only  Skip upserts; perform independent post-migration verification
 *                  and discrepancy reporting against existing MongoDB data.
 *   --help         Display usage information.
 */

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

// Candidate locations for mongodb_store.json across local dev, Docker container, and repo root
export const candidatePaths = [
  path.resolve(process.cwd(), 'data/mongodb_store.json'),
  path.resolve(process.cwd(), 'backend/data/mongodb_store.json'),
  path.resolve(process.cwd(), 'sheks-lms/backend/data/mongodb_store.json'),
  '/app/data/mongodb_store.json',
  '/app/data-seed/mongodb_store.json',
];

// --- Pre-flight JSON Validation ---
export function validateStoreStructure(store) {
  const errors = [];
  const warnings = [];

  if (!store || typeof store !== 'object') {
    return { valid: false, errors: ['Root JSON store is not a valid object'], warnings };
  }

  // 1. Check required top-level sections
  const requiredSections = ['users', 'courses', 'enrollments', 'quizResults', 'auditLogs', 'contactInquiries'];
  for (const sec of requiredSections) {
    if (!(sec in store)) {
      errors.push(`Missing required root section: '${sec}'`);
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors, warnings };
  }

  // 2. Validate Users
  const userMap = store.users || {};
  const seenUserEmails = new Set();
  const seenUserIds = new Set();

  for (const [key, user] of Object.entries(userMap)) {
    if (!user || typeof user !== 'object') {
      errors.push(`User entry '${key}' is not an object`);
      continue;
    }
    const email = (user.email || '').trim().toLowerCase();
    if (!email) {
      errors.push(`User entry '${key}' has missing or empty email`);
    } else if (seenUserEmails.has(email)) {
      errors.push(`Duplicate user email detected: '${email}'`);
    } else {
      seenUserEmails.add(email);
    }

    if (user.id) {
      if (seenUserIds.has(user.id)) {
        warnings.push(`Duplicate user id detected: '${user.id}' (Email: ${email})`);
      } else {
        seenUserIds.add(user.id);
      }
    }

    const hash = user.passwordHash || user.password;
    if (!hash || typeof hash !== 'string' || hash.trim().length === 0) {
      warnings.push(`User '${email || key}' has no passwordHash (pending registration or OTP stage)`);
    } else if (!hash.startsWith('$2a$') && !hash.startsWith('$2b$')) {
      warnings.push(`User '${email}' password hash does not have standard bcrypt prefix ($2a$/$2b$)`);
    }

    if (!user.role) {
      errors.push(`User '${email || key}' is missing role definition`);
    }
  }

  // 3. Validate Courses
  const courseMap = store.courses || {};
  const seenCourseIds = new Set();
  for (const [key, course] of Object.entries(courseMap)) {
    if (!course || typeof course !== 'object') {
      errors.push(`Course entry '${key}' is not an object`);
      continue;
    }
    const id = course.id || key;
    if (!id) {
      errors.push(`Course entry '${key}' has no identifiable id`);
    } else if (seenCourseIds.has(id)) {
      errors.push(`Duplicate course id detected: '${id}'`);
    } else {
      seenCourseIds.add(id);
    }

    if (!course.title) {
      errors.push(`Course '${id}' is missing a title`);
    }
  }

  // 4. Validate Enrollments
  const enrollmentMap = store.enrollments || {};
  const seenEnrollmentIds = new Set();
  for (const [userKey, list] of Object.entries(enrollmentMap)) {
    if (!Array.isArray(list)) {
      errors.push(`Enrollment bucket for '${userKey}' is not an array`);
      continue;
    }
    for (const enr of list) {
      if (!enr || typeof enr !== 'object') {
        errors.push(`Invalid enrollment entry in bucket '${userKey}'`);
        continue;
      }
      const id = enr.id || `${userKey}-${enr.courseId}`;
      if (seenEnrollmentIds.has(id)) {
        warnings.push(`Duplicate enrollment id '${id}' in user bucket '${userKey}'`);
      } else {
        seenEnrollmentIds.add(id);
      }
      if (!enr.courseId) {
        errors.push(`Enrollment '${id}' in bucket '${userKey}' is missing courseId`);
      }
    }
  }

  // 5. Validate Quiz Results
  const quizMap = store.quizResults || {};
  const seenQuizIds = new Set();
  for (const [userKey, list] of Object.entries(quizMap)) {
    if (!Array.isArray(list)) {
      errors.push(`Quiz result bucket for '${userKey}' is not an array`);
      continue;
    }
    for (const q of list) {
      if (!q || typeof q !== 'object') {
        errors.push(`Invalid quiz result entry in bucket '${userKey}'`);
        continue;
      }
      const id = q.id || `${userKey}-${q.courseId}-${q.timestamp || Date.now()}`;
      if (seenQuizIds.has(id)) {
        warnings.push(`Duplicate quiz result id '${id}' in bucket '${userKey}'`);
      } else {
        seenQuizIds.add(id);
      }
    }
  }

  // 6. Validate Audit Logs
  if (!Array.isArray(store.auditLogs)) {
    errors.push(`'auditLogs' section is not an array`);
  }

  // 7. Validate Contact Inquiries
  const inquiryMap = store.contactInquiries || {};
  const seenInquiryIds = new Set();
  for (const [key, inq] of Object.entries(inquiryMap)) {
    if (!inq || typeof inq !== 'object') {
      errors.push(`Contact inquiry entry '${key}' is not an object`);
      continue;
    }
    const id = inq.id || key;
    if (seenInquiryIds.has(id)) {
      warnings.push(`Duplicate contact inquiry id: '${id}'`);
    } else {
      seenInquiryIds.add(id);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    counts: {
      users: Object.keys(userMap).length,
      courses: Object.keys(courseMap).length,
      enrollments: seenEnrollmentIds.size,
      quizResults: seenQuizIds.size,
      auditLogs: (store.auditLogs || []).length,
      contactInquiries: Object.keys(inquiryMap).length,
    },
  };
}

// --- Main Migration Workflow ---
export async function main(options = {}) {
  const args = process.argv.slice(2);
  const isDryRun = options.dryRun ?? args.includes('--dry-run');
  const isVerifyOnly = options.verifyOnly ?? args.includes('--verify-only');
  const showHelp = args.includes('--help') || args.includes('-h');

  if (showHelp) {
    console.log(`
SHEK'sLMS MongoDB Migration Utility
Usage:
  node scripts/migrate_to_mongodb.mjs [options]

Options:
  --dry-run      Test destination connection, count records, and validate JSON without writing.
                 Exits with code 1 if MongoDB is unreachable or JSON is invalid.
  --verify-only  Run independent post-migration verification on existing MongoDB data.
  --help, -h     Show this help message.

Environment Variables:
  MONGODB_URI    Target MongoDB connection string (default: mongodb://127.0.0.1:27017/sheks_lms)
  DATABASE_URL   Alternative MongoDB connection string
`);
    process.exit(0);
  }

  const rawUri = options.uri || process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb://127.0.0.1:27017/sheks_lms';
  const sanitizedUri = rawUri.replace(/:([^:@]+)@/, ':***@');

  const storePath = options.storePath || candidatePaths.find((p) => {
    try {
      return fs.existsSync(p) && fs.statSync(p).size > 0;
    } catch {
      return false;
    }
  });

  console.log(`\n========================================================================`);
  console.log(`  SHEK'sLMS — Production MongoDB Migration & Verification Utility      `);
  console.log(`========================================================================`);
  console.log(`Target MongoDB URI : ${sanitizedUri}`);
  console.log(`Execution Mode     : ${isDryRun ? 'DRY RUN (Preview & Validation Only)' : isVerifyOnly ? 'VERIFY ONLY (No Upserts)' : 'LIVE MIGRATION'}`);

  // 1. Locate and read JSON store
  if (!storePath || !fs.existsSync(storePath)) {
    console.error(`\n❌ Error: Local JSON database store not found.`);
    console.error(`Searched candidate paths:`);
    candidatePaths.forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }

  console.log(`Source Store File  : ${storePath}`);

  let store;
  try {
    const raw = fs.readFileSync(storePath, 'utf8');
    store = JSON.parse(raw);
  } catch (parseErr) {
    console.error(`\n❌ Error: Failed to parse JSON database store at '${storePath}': ${parseErr.message}`);
    process.exit(1);
  }

  // 2. Perform Pre-Flight Structural Validation
  console.log(`\n--- Pre-Flight Structural Validation ---`);
  const validation = validateStoreStructure(store);

  if (validation.warnings.length > 0) {
    console.log(`⚠️ Pre-Flight Warnings (${validation.warnings.length}):`);
    validation.warnings.forEach((w) => console.log(`   - ${w}`));
  }

  if (!validation.valid) {
    console.error(`\n❌ Validation Failed with ${validation.errors.length} fatal error(s):`);
    validation.errors.forEach((err) => console.error(`   ✖ ${err}`));
    console.error(`\nMigration aborted due to data integrity violations.`);
    process.exit(1);
  }

  console.log(`✓ Source JSON store structure is valid and intact.`);
  console.log(`\nSource Inventory:`);
  console.log(`  - Users            : ${validation.counts.users}`);
  console.log(`  - Courses          : ${validation.counts.courses}`);
  console.log(`  - Enrollments      : ${validation.counts.enrollments}`);
  console.log(`  - Quiz Results     : ${validation.counts.quizResults}`);
  console.log(`  - Audit Logs       : ${validation.counts.auditLogs}`);
  console.log(`  - Contact Inquiries: ${validation.counts.contactInquiries}`);

  // 3. Connect to Target MongoDB (Must succeed for both dry-run and live migration)
  console.log(`\n--- Connecting to Target MongoDB ---`);
  try {
    await mongoose.connect(rawUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    console.log(`✓ Connected successfully to MongoDB.`);
  } catch (connErr) {
    console.error(`\n❌ Fatal Connection Error: Unable to connect to MongoDB at '${sanitizedUri}'.`);
    console.error(`   Error details: ${connErr.message}`);
    console.error(`\n[DIAGNOSTIC GUIDANCE]`);
    console.error(`  1. If running with Docker Compose:`);
    console.error(`     Ensure mongodb service is up and healthy: 'docker compose -f docker-compose.prod.yml ps'`);
    console.error(`  2. If running locally:`);
    console.error(`     Verify MongoDB is listening on 127.0.0.1:27017 or start the service.`);
    console.error(`  3. Check credentials and authSource parameter in MONGODB_URI.`);
    console.error(`\n[MIGRATION HALTED: NONZERO EXIT STATUS]`);
    process.exit(1);
  }

  const db = mongoose.connection.db;
  if (!db) {
    console.error('❌ Error: MongoDB connection object is undefined.');
    process.exit(1);
  }

  // 4. Query Destination Pre-Migration Record Counts
  const preCounts = {
    users: await db.collection('users').countDocuments().catch(() => 0),
    courses: await db.collection('courses').countDocuments().catch(() => 0),
    enrollments: await db.collection('enrollments').countDocuments().catch(() => 0),
    quizresults: await db.collection('quizresults').countDocuments().catch(() => 0),
    auditlogs: await db.collection('auditlogs').countDocuments().catch(() => 0),
    contactinquiries: await db.collection('contactinquiries').countDocuments().catch(() => 0),
  };

  // --- DRY RUN MODE ---
  if (isDryRun) {
    console.log(`\n========================================================================`);
    console.log(`  DRY RUN REPORT — SOURCE VS DESTINATION MATRIX                        `);
    console.log(`========================================================================`);
    console.log(`Collection Name      | Source JSON Count | Destination Pre-Count | Est. Upserts`);
    console.log(`------------------------------------------------------------------------`);
    console.log(`users                | ${String(validation.counts.users).padEnd(17)} | ${String(preCounts.users).padEnd(21)} | ${validation.counts.users}`);
    console.log(`courses              | ${String(validation.counts.courses).padEnd(17)} | ${String(preCounts.courses).padEnd(21)} | ${validation.counts.courses}`);
    console.log(`enrollments          | ${String(validation.counts.enrollments).padEnd(17)} | ${String(preCounts.enrollments).padEnd(21)} | ${validation.counts.enrollments}`);
    console.log(`quizresults          | ${String(validation.counts.quizResults).padEnd(17)} | ${String(preCounts.quizresults).padEnd(21)} | ${validation.counts.quizResults}`);
    console.log(`auditlogs            | ${String(validation.counts.auditLogs).padEnd(17)} | ${String(preCounts.auditlogs).padEnd(21)} | ${validation.counts.auditLogs}`);
    console.log(`contactinquiries     | ${String(validation.counts.contactInquiries).padEnd(17)} | ${String(preCounts.contactinquiries).padEnd(21)} | ${validation.counts.contactInquiries}`);
    console.log(`------------------------------------------------------------------------`);

    console.log(`\n✓ [DRY RUN VALIDATION PASSED]`);
    console.log(`  - Target MongoDB is online and responsive.`);
    console.log(`  - Source JSON store schema is fully verified.`);
    console.log(`  - Zero records were modified, written, or deleted.`);
    console.log(`  - The environment is ready for live migration.`);
    await mongoose.disconnect();
    process.exit(0);
  }

  // --- LIVE MIGRATION OR VERIFY-ONLY ---
  const upsertStats = {
    users: 0,
    courses: 0,
    enrollments: 0,
    quizresults: 0,
    auditlogs: 0,
    contactinquiries: 0,
  };

  if (!isVerifyOnly) {
    console.log(`\n--- Executing Idempotent Document Upserts ---`);

    // 1. Users
    for (const user of Object.values(store.users || {})) {
      const userDoc = { ...user };
      const email = userDoc.email.toLowerCase().trim();
      delete userDoc._id;
      userDoc.email = email;
      if (userDoc.password && !userDoc.passwordHash) {
        userDoc.passwordHash = userDoc.password;
      }
      delete userDoc.password;

      await db.collection('users').updateOne(
        { email },
        { $set: userDoc },
        { upsert: true }
      );
      upsertStats.users++;
    }
    console.log(`✓ Users upserted: ${upsertStats.users}`);

    // 2. Courses
    for (const course of Object.values(store.courses || {})) {
      const courseDoc = { ...course };
      const id = courseDoc.id;
      delete courseDoc._id;
      await db.collection('courses').updateOne(
        { id },
        { $set: courseDoc },
        { upsert: true }
      );
      upsertStats.courses++;
    }
    console.log(`✓ Courses upserted: ${upsertStats.courses}`);

    // 3. Enrollments
    for (const [userEmail, enrList] of Object.entries(store.enrollments || {})) {
      if (Array.isArray(enrList)) {
        for (const enr of enrList) {
          const enrDoc = { ...enr };
          delete enrDoc._id;
          const id = enrDoc.id || `${userEmail}-${enrDoc.courseId}`;
          enrDoc.id = id;
          await db.collection('enrollments').updateOne(
            { id },
            { $set: enrDoc },
            { upsert: true }
          );
          upsertStats.enrollments++;
        }
      }
    }
    console.log(`✓ Enrollments upserted: ${upsertStats.enrollments}`);

    // 4. Quiz Results
    for (const [userEmail, qList] of Object.entries(store.quizResults || {})) {
      if (Array.isArray(qList)) {
        for (const q of qList) {
          const qDoc = { ...q };
          delete qDoc._id;
          const id = qDoc.id || `${userEmail}-${qDoc.courseId}-${qDoc.timestamp || Date.now()}`;
          qDoc.id = id;
          await db.collection('quizresults').updateOne(
            { id },
            { $set: qDoc },
            { upsert: true }
          );
          upsertStats.quizresults++;
        }
      }
    }
    console.log(`✓ Quiz Results upserted: ${upsertStats.quizresults}`);

    // 5. Audit Logs
    for (const log of (store.auditLogs || [])) {
      const logDoc = { ...log };
      delete logDoc._id;
      const id = logDoc.id || `audit-${logDoc.timestamp || Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      logDoc.id = id;
      await db.collection('auditlogs').updateOne(
        { id },
        { $set: logDoc },
        { upsert: true }
      );
      upsertStats.auditlogs++;
    }
    console.log(`✓ Audit Logs upserted: ${upsertStats.auditlogs}`);

    // 6. Contact Inquiries
    for (const inq of Object.values(store.contactInquiries || {})) {
      const inqDoc = { ...inq };
      delete inqDoc._id;
      const id = inqDoc.id || `inq-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      inqDoc.id = id;
      await db.collection('contactinquiries').updateOne(
        { id },
        { $set: inqDoc },
        { upsert: true }
      );
      upsertStats.contactinquiries++;
    }
    console.log(`✓ Contact Inquiries upserted: ${upsertStats.contactinquiries}`);
  }

  // --- INDEPENDENT POST-MIGRATION VERIFICATION ---
  console.log(`\n--- Running Independent Post-Migration Verification ---`);

  const postCounts = {
    users: await db.collection('users').countDocuments(),
    courses: await db.collection('courses').countDocuments(),
    enrollments: await db.collection('enrollments').countDocuments(),
    quizresults: await db.collection('quizresults').countDocuments(),
    auditlogs: await db.collection('auditlogs').countDocuments(),
    contactinquiries: await db.collection('contactinquiries').countDocuments(),
  };

  const discrepancies = [];

  const collections = [
    { name: 'users', source: validation.counts.users, dest: postCounts.users, upserted: upsertStats.users },
    { name: 'courses', source: validation.counts.courses, dest: postCounts.courses, upserted: upsertStats.courses },
    { name: 'enrollments', source: validation.counts.enrollments, dest: postCounts.enrollments, upserted: upsertStats.enrollments },
    { name: 'quizresults', source: validation.counts.quizResults, dest: postCounts.quizresults, upserted: upsertStats.quizresults },
    { name: 'auditlogs', source: validation.counts.auditLogs, dest: postCounts.auditlogs, upserted: upsertStats.auditlogs },
    { name: 'contactinquiries', source: validation.counts.contactInquiries, dest: postCounts.contactinquiries, upserted: upsertStats.contactinquiries },
  ];

  console.log(`\n========================================================================================`);
  console.log(`  SHEK'sLMS — Database Migration Verification & Discrepancy Matrix                      `);
  console.log(`========================================================================================`);
  console.log(`Collection Name      | Source JSON | Pre-Mig | Upserted | Post-Mig Count | Status`);
  console.log(`----------------------------------------------------------------------------------------`);

  for (const c of collections) {
    let status = 'VERIFIED';
    if (c.dest < c.source) {
      status = 'DEFICIT (FAIL)';
      discrepancies.push(`Collection '${c.name}': Destination count (${c.dest}) is less than Source count (${c.source})`);
    }
    console.log(
      `${c.name.padEnd(20)} | ` +
      `${String(c.source).padEnd(11)} | ` +
      `${String(preCounts[c.name] || 0).padEnd(7)} | ` +
      `${String(c.upserted).padEnd(8)} | ` +
      `${String(c.dest).padEnd(14)} | ` +
      `${status}`
    );
  }
  console.log(`----------------------------------------------------------------------------------------`);

  // Spot check critical records
  console.log(`\n--- Integrity Spot-Checks ---`);
  const superAdmin = await db.collection('users').findOne({ email: 'shekannah2003@gmail.com' });
  if (superAdmin && superAdmin.role === 'SUPER_ADMIN' && superAdmin.passwordHash) {
    console.log(`  ✓ Super Admin account verified: 'shekannah2003@gmail.com' (Role: ${superAdmin.role}, Hash: bcrypt preserved)`);
  } else {
    discrepancies.push("Super Admin 'shekannah2003@gmail.com' verification failed");
    console.error(`  ✖ Super Admin account missing or invalid`);
  }

  const founderUser = await db.collection('users').findOne({ email: 'hhusenappa112@gmail.com' });
  if (founderUser && founderUser.passwordHash) {
    console.log(`  ✓ Founder account verified: 'hhusenappa112@gmail.com' (Hash: bcrypt preserved)`);
  } else {
    discrepancies.push("User 'hhusenappa112@gmail.com' verification failed");
    console.error(`  ✖ Founder account missing or invalid`);
  }

  const sampleCourse = await db.collection('courses').findOne({ id: 'course-os-core' });
  if (sampleCourse && sampleCourse.title) {
    console.log(`  ✓ Sample Core Course verified: '${sampleCourse.id}' - "${sampleCourse.title}"`);
  } else {
    discrepancies.push("Sample course 'course-os-core' missing");
    console.error(`  ✖ Sample course 'course-os-core' missing`);
  }

  await mongoose.disconnect();

  if (discrepancies.length > 0) {
    console.error(`\n❌ Migration Completed with ${discrepancies.length} Discrepancy(ies):`);
    discrepancies.forEach((d) => console.error(`   ✖ ${d}`));
    process.exit(1);
  }

  console.log(`\n========================================================================================`);
  console.log(`  ✓ MIGRATION & INDEPENDENT VERIFICATION SUCCESSFUL (0 DISCREPANCIES)                  `);
  console.log(`========================================================================================\n`);
  process.exit(0);
}

const isDirectExecution = process.argv[1] && (
  process.argv[1].endsWith('migrate_to_mongodb.mjs') ||
  process.argv[1].endsWith('migrate_to_mongo_atlas.mjs')
);

if (isDirectExecution) {
  main().catch((err) => {
    console.error('\n❌ Unhandled Migration Error:', err.message);
    process.exit(1);
  });
}

import fs from 'fs';
import jwt from 'jsonwebtoken';

const BASE_URL = 'http://127.0.0.1:5001';
const JWT_SECRET = 'sheks_lms_super_secret_jwt_key_2026_enterprise';

const results = [];

function recordTest(category, testName, expected, actual, pass, severity, details) {
  results.push({
    category,
    testName,
    expected,
    actual,
    status: pass ? 'PASS' : 'FAIL',
    severity: pass ? 'NONE' : severity,
    details: details || '',
  });
  const symbol = pass ? '✓ [PASS]' : '✗ [VULNERABILITY DETECTED]';
  console.log(`${symbol} [${category}] ${testName} -> Actual: ${actual} (${severity})`);
}

async function runAudit() {
  console.log('======================================================================');
  console.log("SHEK'sLMS Automated Penetration Testing & Vulnerability Assessment");
  console.log('======================================================================\n');

  // --- PREPARATION: Generate test tokens for different roles ---
  const learnerToken = jwt.sign(
    { userId: 'user-audit-learner', email: 'audit.learner@shekslms.com', role: 'LEARNER', organizationId: 'org-pes' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const trainerToken = jwt.sign(
    { userId: 'user-audit-trainer', email: 'audit.trainer@shekslms.com', role: 'TRAINER', organizationId: 'org-bmsce' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const orgAdminToken = jwt.sign(
    { userId: 'user-audit-org-a', email: 'admin@company-a.com', role: 'ORG_ADMIN', organizationId: 'Company-A' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const superAdminToken = jwt.sign(
    { userId: 'user-audit-superadmin', email: 'shekannah2003@gmail.com', role: 'SUPER_ADMIN', organizationId: 'sheks-global' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const expiredToken = jwt.sign(
    { userId: 'user-expired', email: 'expired@shekslms.com', role: 'LEARNER' },
    JWT_SECRET,
    { expiresIn: '-10s' }
  );

  const tamperedToken = learnerToken.slice(0, -6) + 'abcdef';

  // ==========================================
  // SECTION 1: AUTHENTICATION & SESSION TESTS
  // ==========================================
  console.log('\n--- 1. Testing Authentication & Session Controls ---');

  // 1.1 Incorrect password rejection
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'shekannah2003@gmail.com', password: 'WrongPassword@999' }),
    });
    recordTest('Authentication', 'Incorrect password rejected with 401', '401', `${res.status}`, res.status === 401, 'CRITICAL');
  } catch (e) {
    recordTest('Authentication', 'Incorrect password rejected with 401', '401', e.message, false, 'CRITICAL');
  }

  // 1.2 Unknown email rejection
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent.user.999@example.com', password: 'Password@123' }),
    });
    recordTest('Authentication', 'Unknown email rejected with 401', '401', `${res.status}`, res.status === 401, 'HIGH');
  } catch (e) {
    recordTest('Authentication', 'Unknown email rejected with 401', '401', e.message, false, 'HIGH');
  }

  // 1.3 JWT Signature Validation (Tampered token rejection)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${tamperedToken}` },
    });
    recordTest('Session Security', 'Tampered JWT rejected with 401', '401', `${res.status}`, res.status === 401, 'CRITICAL');
  } catch (e) {
    recordTest('Session Security', 'Tampered JWT rejected with 401', '401', e.message, false, 'CRITICAL');
  }

  // 1.4 JWT Expiration Enforcement
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    recordTest('Session Security', 'Expired JWT rejected with 401', '401', `${res.status}`, res.status === 401, 'HIGH');
  } catch (e) {
    recordTest('Session Security', 'Expired JWT rejected with 401', '401', e.message, false, 'HIGH');
  }

  // 1.5 Token exposure in Registration response
  try {
    const testRegEmail = `sec.audit.${Date.now()}@shekslms.com`;
    const res = await fetch(`${BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: 'Sec',
        lastName: 'Test',
        email: testRegEmail,
        password: 'Password@2026!',
        confirmPassword: 'Password@2026!',
        phone: '9845012345',
        organizationName: 'PES University',
        role: 'LEARNER',
      }),
    });
    const data = await res.json();
    const tokenExposed = Boolean(data.data?.verificationToken);
    recordTest(
      'Information Exposure',
      'Verification token NOT exposed in registration response',
      'No token exposed',
      tokenExposed ? 'TOKEN EXPOSED IN JSON' : 'Protected',
      !tokenExposed,
      'MEDIUM',
      `Exposed token: ${data.data?.verificationToken}`
    );
  } catch (e) {
    recordTest('Information Exposure', 'Verification token check', 'No token exposed', e.message, false, 'MEDIUM');
  }

  // ==========================================
  // SECTION 2: AUTHORIZATION & RBAC TESTS
  // ==========================================
  console.log('\n--- 2. Testing Authorization & Role-Based Access Controls ---');

  // 2.1 Learner accessing Admin APIs (Broken Access Control)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${learnerToken}` },
    });
    recordTest(
      'Access Control',
      'Learner token forbidden from Admin dashboard (403)',
      '403',
      `${res.status}`,
      res.status === 403,
      'CRITICAL',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Access Control', 'Learner accessing Admin dashboard', '403', e.message, false, 'CRITICAL');
  }

  // 2.2 Unauthenticated Access to Admin APIs
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/dashboard/stats`);
    recordTest(
      'Access Control',
      'Unauthenticated request rejected from Admin dashboard (401/403)',
      '401 or 403',
      `${res.status}`,
      res.status === 401 || res.status === 403,
      'CRITICAL',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Access Control', 'Unauthenticated admin request', '401/403', e.message, false, 'CRITICAL');
  }

  // 2.3 Spoofed Header (x-user-role: SUPER_ADMIN) bypass
  try {
    const res = await fetch(`${BASE_URL}/api/v1/admin/dashboard/stats`, {
      headers: { 'x-user-role': 'SUPER_ADMIN' },
    });
    recordTest(
      'Access Control',
      'Spoofed x-user-role header rejected from Admin dashboard',
      '401 or 403',
      `${res.status}`,
      res.status === 401 || res.status === 403,
      'CRITICAL',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Access Control', 'Spoofed header check', '401/403', e.message, false, 'CRITICAL');
  }

  // 2.4 Unauthenticated Database Dump (/api/v1/auth/all-data)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/all-data`);
    const data = await res.json().catch(() => ({}));
    const isExposed = res.ok && Boolean(data.data?.users);
    recordTest(
      'Access Control',
      'Unauthenticated DB dump (/all-data) rejected (401/403)',
      '401 or 403',
      `${res.status} (${isExposed ? 'DATABASE DUMP RETURNED' : 'Denied'})`,
      (res.status === 401 || res.status === 403) && !isExposed,
      'CRITICAL',
      `Users count leaked: ${data.data?.users?.length || 0}`
    );
  } catch (e) {
    recordTest('Access Control', 'Unauthenticated all-data check', '401/403', e.message, false, 'CRITICAL');
  }

  // 2.5 Unauthenticated User List (/api/v1/auth/users)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/users`);
    const data = await res.json().catch(() => ({}));
    const isExposed = res.ok && Array.isArray(data.data) && data.data.length > 0;
    recordTest(
      'Access Control',
      'Unauthenticated user list (/users) rejected (401/403)',
      '401 or 403',
      `${res.status} (${isExposed ? 'ALL USER PROFILES LEAKED' : 'Denied'})`,
      (res.status === 401 || res.status === 403) && !isExposed,
      'HIGH',
      `Leaked profiles: ${data.data?.length || 0}`
    );
  } catch (e) {
    recordTest('Access Control', 'Unauthenticated users list', '401/403', e.message, false, 'HIGH');
  }

  // 2.6 Unauthenticated Privilege Escalation (/api/v1/auth/users/:id)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/users/user-audit-learner`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'SUPER_ADMIN' }),
    });
    recordTest(
      'Access Control',
      'Unauthenticated role change via PATCH rejected (401/403)',
      '401 or 403',
      `${res.status}`,
      res.status === 401 || res.status === 403,
      'CRITICAL',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Access Control', 'Role modification check', '401/403', e.message, false, 'CRITICAL');
  }

  // 2.7 Public Course Registrations Student PII Leak (/api/v1/courses/registrations)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/courses/registrations`);
    const data = await res.json().catch(() => ({}));
    const isExposed = res.ok && Array.isArray(data.data) && data.data.length > 0;
    recordTest(
      'Information Exposure',
      'Course registrations student PII protected from public access',
      '401 or 403',
      `${res.status} (${isExposed ? 'STUDENT PHONES/EMAILS LEAKED' : 'Protected'})`,
      (res.status === 401 || res.status === 403) && !isExposed,
      'HIGH',
      `Exposed registrations: ${data.data?.length || 0}`
    );
  } catch (e) {
    recordTest('Information Exposure', 'Course registrations PII', '401/403', e.message, false, 'HIGH');
  }

  // 2.8 IDOR / Cross-User Access in Student Dashboard
  try {
    // Unauthenticated request passing victim email
    const res = await fetch(`${BASE_URL}/api/student/dashboard?email=shekanna@shekslms.com`);
    const data = await res.json().catch(() => ({}));
    const isDataLeaked = res.ok && Boolean(data.data?.user || data.data?.student);
    recordTest(
      'Access Control / IDOR',
      'Student dashboard requires matching auth token and blocks IDOR',
      '401 or 403',
      `${res.status} (${isDataLeaked ? 'VICTIM DATA LEAKED' : 'Protected'})`,
      (res.status === 401 || res.status === 403) && !isDataLeaked,
      'HIGH',
      `Data returned: ${Boolean(data.data)}`
    );
  } catch (e) {
    recordTest('Access Control / IDOR', 'Student dashboard IDOR check', '401/403', e.message, false, 'HIGH');
  }

  // 2.9 Unauthenticated Progress Tampering (/save-progress)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/save-progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'victim@shekslms.com',
        courseId: 'course-aws-devops',
        lessonId: 'lesson-1',
        isCompleted: true,
      }),
    });
    recordTest(
      'Integrity / Access Control',
      'save-progress requires authentication and ownership (401/403)',
      '401 or 403',
      `${res.status}`,
      res.status === 401 || res.status === 403,
      'HIGH',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Integrity / Access Control', 'save-progress check', '401/403', e.message, false, 'HIGH');
  }

  // 2.10 Unauthenticated Quiz Score Forgery (/save-quiz)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/save-quiz`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userEmail: 'victim@shekslms.com',
        courseId: 'course-aws-devops',
        score: 100,
        passed: true,
      }),
    });
    recordTest(
      'Integrity / Access Control',
      'save-quiz requires authentication and ownership (401/403)',
      '401 or 403',
      `${res.status}`,
      res.status === 401 || res.status === 403,
      'HIGH',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Integrity / Access Control', 'save-quiz check', '401/403', e.message, false, 'HIGH');
  }

  // 2.11 Multi-Tenant Org Console Cross-Tenant Access
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/org-console?org=Company-B`, {
      headers: { Authorization: `Bearer ${orgAdminToken}` }, // Company-A admin querying Company-B
    });
    const data = await res.json().catch(() => ({}));
    // Should be 403 or scoped strictly to Company-A
    const returnedOrg = data.data?.organization?.name || data.data?.tenantName;
    const isBreached = res.ok && returnedOrg === 'Company-B';
    recordTest(
      'Multi-Tenancy',
      'Org Admin cannot access records of another tenant',
      '403 or Scoped to Caller Org',
      `${res.status} (Target: ${returnedOrg || 'N/A'})`,
      res.status === 403 || !isBreached,
      'HIGH',
      `Returned organization: ${returnedOrg}`
    );
  } catch (e) {
    recordTest('Multi-Tenancy', 'Org console isolation', '403 or Scoped', e.message, false, 'HIGH');
  }

  // ==========================================
  // SECTION 3: INJECTION & SENSITIVE DATA
  // ==========================================
  console.log('\n--- 3. Testing Injection & Data Sanitization ---');

  // 3.1 NoSQL Injection in Login (Object payload)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: { $gt: '' }, password: { $gt: '' } }),
    });
    recordTest(
      'Injection',
      'NoSQL injection payload in login rejected with 400',
      '400 Bad Request',
      `${res.status}`,
      res.status === 400,
      'HIGH',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Injection', 'NoSQL injection payload in login', '400', e.message, false, 'HIGH');
  }

  // 3.2 Audit Log Injection (/api/v1/auth/audit-log)
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/audit-log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'FORGED_AUDIT', details: 'Malicious injection' }),
    });
    recordTest(
      'Integrity',
      'Unauthenticated audit log injection rejected (401/403)',
      '401 or 403',
      `${res.status}`,
      res.status === 401 || res.status === 403,
      'MEDIUM',
      `Status: ${res.status}`
    );
  } catch (e) {
    recordTest('Integrity', 'Audit log injection', '401/403', e.message, false, 'MEDIUM');
  }

  console.log('\n======================================================================');
  console.log('Pre-Patch Audit Summary:');
  const passedCount = results.filter((r) => r.status === 'PASS').length;
  const failedCount = results.filter((r) => r.status === 'FAIL').length;
  console.log(`Total Checks: ${results.length} | Passed: ${passedCount} | Vulnerabilities Detected: ${failedCount}`);
  console.log('======================================================================\n');

  fs.writeFileSync(
    '/home/huseni/.gemini/antigravity/brain/85ecef78-0869-4c33-aa94-d790865ba69b/scratch/pre_patch_audit_results.json',
    JSON.stringify(results, null, 2)
  );
}

runAudit().catch(console.error);

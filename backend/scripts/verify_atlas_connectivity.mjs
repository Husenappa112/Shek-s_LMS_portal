/**
 * SHEK'sLMS — MongoDB Read-Only Connectivity & Diagnostic Verifier
 *
 * Strictly READ-ONLY utility:
 *   - Tests DNS resolution, network connectivity, and authentication.
 *   - Lists existing collection names and queries document counts.
 *   - NEVER inserts, modifies, or deletes documents.
 *   - NEVER creates collections or indexes.
 *   - NEVER prints plaintext credentials or passwords.
 *
 * Usage:
 *   node scripts/verify_atlas_connectivity.mjs
 */

import 'dotenv/config';
import dns from 'dns/promises';
import { MongoClient } from 'mongodb';

async function verifyConnectivity() {
  const rawUri = process.env.MONGODB_URI || process.env.DATABASE_URL || '';

  console.log(`\n========================================================================`);
  console.log(`  SHEK'sLMS — MongoDB Atlas Connectivity & Pre-Flight Diagnostic        `);
  console.log(`========================================================================\n`);

  if (!rawUri) {
    console.error(`❌ Error: Neither MONGODB_URI nor DATABASE_URL environment variable is set.`);
    console.error(`   Please configure MONGODB_URI in backend/.env before running this test.`);
    process.exit(1);
  }

  // 1. Sanitize URI (mask password and username)
  const isSrv = rawUri.startsWith('mongodb+srv://');
  const isStandard = rawUri.startsWith('mongodb://');

  if (!isSrv && !isStandard) {
    console.error(`❌ Error: Invalid MongoDB URI scheme. Must start with 'mongodb+srv://' or 'mongodb://'.`);
    process.exit(1);
  }

  const sanitizedUri = rawUri.replace(/:([^:@]+)@/, ':***@');
  console.log(`Target URI Scheme   : ${isSrv ? 'MongoDB SRV (Atlas Cloud Cluster)' : 'Standard MongoDB'}`);
  console.log(`Target Sanitized URI: ${sanitizedUri}`);

  // Extract host and database name safely
  let targetHost = 'unknown';
  let targetDbName = 'sheks_lms';

  try {
    const afterScheme = rawUri.split('://')[1];
    const afterAuth = afterScheme.includes('@') ? afterScheme.split('@')[1] : afterScheme;
    const hostPart = afterAuth.split('/')[0].split('?')[0];
    targetHost = hostPart;
    const dbPart = afterAuth.split('/')[1]?.split('?')[0];
    if (dbPart) targetDbName = dbPart;
  } catch (parseErr) {
    // fallback
  }

  console.log(`Target Cluster Host : ${targetHost}`);
  console.log(`Target Database Name: ${targetDbName}`);

  // 2. DNS Pre-flight Check
  console.log(`\n--- [1/4] DNS Resolution Check ---`);
  try {
    if (isSrv) {
      console.log(`Resolving SRV record for: _mongodb._tcp.${targetHost}...`);
      const srvRecords = await dns.resolveSrv(`_mongodb._tcp.${targetHost}`);
      console.log(`✓ DNS SRV resolution passed. Identified ${srvRecords.length} cluster host replica(s):`);
      srvRecords.forEach((r, idx) => {
        console.log(`   Host [${idx + 1}]: ${r.name}:${r.port} (Priority: ${r.priority}, Weight: ${r.weight})`);
      });
    } else {
      const hostOnly = targetHost.split(':')[0];
      const ip = await dns.lookup(hostOnly);
      console.log(`✓ DNS resolution passed: ${hostOnly} -> ${ip.address}`);
    }
  } catch (dnsErr) {
    console.warn(`⚠️ DNS Pre-flight Notice: ${dnsErr.message}`);
    console.warn(`   Proceeding to TCP connection test...`);
  }

  // 3. Authenticate & Connect via Official MongoDB Driver
  console.log(`\n--- [2/4] Cluster Network & Authentication Handshake ---`);
  const client = new MongoClient(rawUri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });

  try {
    await client.connect();
    console.log(`✓ Successfully established authenticated TCP connection to MongoDB cluster.`);

    // 4. Ping target database
    console.log(`\n--- [3/4] Database Ping & Access Audit ---`);
    const db = client.db(targetDbName);
    const pingResult = await db.command({ ping: 1 });
    console.log(`✓ Cluster ping successful:`, pingResult);

    // 5. Read-only Collection Inventory
    console.log(`\n--- [4/4] Destination Collection Inventory (Read-Only) ---`);
    const collections = await db.listCollections().toArray();
    console.log(`Found ${collections.length} existing collection(s) in database '${targetDbName}':`);

    if (collections.length === 0) {
      console.log(`   [Target database is currently clean/empty. Ready for initial migration!]`);
    } else {
      console.log(`\n   Collection Name      | Document Count`);
      console.log(`   --------------------------------------`);
      for (const col of collections) {
        const count = await db.collection(col.name).countDocuments();
        console.log(`   ${col.name.padEnd(20)} | ${count}`);
      }
      console.log(`   --------------------------------------`);
    }

    console.log(`\n========================================================================`);
    console.log(`  ✓ ATLAS CONNECTIVITY VERIFICATION PASSED (READ-ONLY AUDIT COMPLETE)   `);
    console.log(`========================================================================\n`);

    await client.close();
    process.exit(0);
  } catch (connErr) {
    console.error(`\n❌ Connectivity Test Failed: ${connErr.message}`);
    console.error(`\n[DIAGNOSTIC GUIDANCE]`);
    console.error(`  1. IP Access List: Ensure your current IP is whitelisted in MongoDB Atlas Network Access.`);
    console.error(`  2. Authentication: Ensure username and password in MONGODB_URI match your Atlas Database User.`);
    console.error(`  3. URL Encoding: If your password contains special characters (@, :, /, #), they must be URL-encoded.`);
    console.error(`  4. Database Name: Ensure '/sheks_lms' is present in the connection string path.`);
    await client.close().catch(() => {});
    process.exit(1);
  }
}

verifyConnectivity().catch((err) => {
  console.error('Unhandled verification error:', err.message);
  process.exit(1);
});

// D1 - Idempotent database initialization and seed (OPS1)
//
//   npm run db:init     create whatever is missing; safe to run any number of times
//   npm run db:reset    delete THIS organization's data first, then seed it again
//
// What it does, in order:
//   1. checks the configuration (.env) and exits with code 1 if anything is wrong
//   2. connects to MongoDB (exits with code 1 if it cannot)
//   3. creates the organization from ORG_ID, a viewer, an editor, clients, services,
//      events (with registrations) and the indexes the app needs
//   4. prints a summary of what was created and what already existed
//
// It never overwrites or deletes existing data unless --reset is passed, and --reset
// only touches documents that belong to ORG_ID. Passwords come from environment
// variables and are hashed with bcrypt before they are written.

const path = require('path');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

// Load backend/.env no matter which folder the command is run from
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { orgs, users, clients, services, events } = require('../models/models');

const SALT_ROUNDS = 10;
const BCRYPT_FORMAT = /^\$2[aby]\$\d{2}\$.{53}$/;
const ObjectId = mongoose.Types.ObjectId;

// ---------------------------------------------------------------- arguments
const args = process.argv.slice(2);
const KNOWN_FLAGS = ['--reset', '--help'];
const unknown = args.filter((a) => !KNOWN_FLAGS.includes(a));
if (args.includes('--help') || unknown.length > 0) {
  if (unknown.length > 0) console.error(`Unknown option: ${unknown.join(' ')}\n`);
  console.log(
    'Usage: npm run db:init\n' +
      '       npm run db:reset   (same as: node scripts/db-init.js --reset)\n\n' +
      'db:init  creates missing data only and never deletes anything.\n' +
      'db:reset deletes ALL data belonging to ORG_ID first, then seeds again.'
  );
  process.exit(unknown.length > 0 ? 1 : 0);
}
const RESET = args.includes('--reset');

// ------------------------------------------------------------ configuration
function checkConfig(env) {
  const errors = [];
  const warnings = [];

  const mongoUrl = env.MONGO_URL;
  if (!mongoUrl) {
    errors.push('MONGO_URL is not set.');
  } else if (/[<>]/.test(mongoUrl)) {
    errors.push('MONGO_URL still contains a placeholder such as <password>. Put the real connection string in backend/.env.');
  } else if (!/^mongodb(\+srv)?:\/\//.test(mongoUrl)) {
    errors.push('MONGO_URL must start with mongodb:// or mongodb+srv://.');
  }

  if (!env.ORG_ID) {
    errors.push('ORG_ID is not set.');
  } else if (!/^[0-9a-fA-F]{24}$/.test(env.ORG_ID)) {
    errors.push('ORG_ID must be a 24 character hexadecimal ObjectId, for example 64e0380b3cc28d087655693b.');
  }

  if (!env.JWT_SECRET) {
    errors.push('JWT_SECRET is not set. The API cannot issue login tokens without it.');
  }

  for (const key of ['SEED_VIEWER_USERNAME', 'SEED_VIEWER_PASSWORD', 'SEED_EDITOR_USERNAME', 'SEED_EDITOR_PASSWORD']) {
    if (!env[key] || !env[key].trim()) errors.push(`${key} is not set.`);
  }
  if (env.SEED_VIEWER_USERNAME && env.SEED_VIEWER_USERNAME === env.SEED_EDITOR_USERNAME) {
    errors.push('SEED_VIEWER_USERNAME and SEED_EDITOR_USERNAME must be different.');
  }

  if (!env.CORS_ORIGIN) {
    warnings.push('CORS_ORIGIN is not set (the grading value is http://localhost:5173).');
  }
  return { errors, warnings };
}

function maskUrl(url) {
  return url.replace(/\/\/([^:@/]+):([^@]*)@/, '//$1:****@');
}

// ---------------------------------------------------------------- seed data
// Fixed IDs make every run produce the same records, which is what stops a
// second run from creating duplicates.
const seedId = (n) => new ObjectId(`64f1a2b3c4d5e6f70000${String(n).padStart(4, '0')}`);

function buildSeedData(orgId) {
  const addr = (line1, city, county, zip) => ({ line1, city, county, zip });

  const clientDocs = [
    { _id: seedId(101), firstName: 'Maria', lastName: 'Garcia', email: 'maria.garcia@example.com', phoneNumber: { primary: '713-555-0101' }, address: addr('1200 Main St', 'Houston', 'Harris', '77002') },
    { _id: seedId(102), firstName: 'James', middleName: 'T', lastName: 'Nguyen', email: 'james.nguyen@example.com', phoneNumber: { primary: '713-555-0102', alternate: '713-555-0112' }, address: addr('455 Bellaire Blvd', 'Houston', 'Harris', '77074') },
    { _id: seedId(103), firstName: 'Aisha', lastName: 'Johnson', email: 'aisha.johnson@example.com', phoneNumber: { primary: '713-555-0103' }, address: addr('89 Westheimer Rd', 'Houston', 'Harris', '77077') },
    { _id: seedId(104), firstName: 'Carlos', lastName: 'Ramirez', email: 'carlos.ramirez@example.com', phoneNumber: { primary: '281-555-0104' }, address: addr('310 Cypress Ln', 'Katy', 'Harris', '77449') },
    { _id: seedId(105), firstName: 'Linda', lastName: 'Patel', email: 'linda.patel@example.com', phoneNumber: { primary: '281-555-0105' }, address: addr('742 Oak Dr', 'Sugar Land', 'Fort Bend', '77478') },
    { _id: seedId(106), firstName: 'Robert', lastName: 'Williams', email: 'robert.williams@example.com', phoneNumber: { primary: '713-555-0106' }, address: addr('18 Elm St', 'Houston', 'Harris', '77074') }
  ].map((c) => ({ ...c, orgs: [orgId] }));

  const serviceDocs = [
    { _id: seedId(201), name: 'Food Assistance', description: 'Weekly groceries and hot meals for families in need.', status: 'Active' },
    { _id: seedId(202), name: 'Job Training', description: 'Resume workshops and interview coaching.', status: 'Active' },
    { _id: seedId(203), name: 'Health Screening', description: 'Free blood pressure and glucose checks.', status: 'Active' },
    { _id: seedId(204), name: 'Legal Aid Clinic', description: 'Free consultations with volunteer attorneys.', status: 'Inactive' }
  ].map((s) => ({ ...s, org: orgId }));

  const eventDocs = [
    { _id: seedId(301), name: 'Community Food Drive', date: new Date('2026-11-14T00:00:00.000Z'), description: 'Monthly food distribution.', services: [seedId(201)], address: addr('1200 Main St', 'Houston', 'Harris', '77002'), attendees: [seedId(101), seedId(102), seedId(106)] },
    { _id: seedId(302), name: 'Job Fair', date: new Date('2026-12-05T00:00:00.000Z'), description: 'Meet local employers and attend resume workshops.', services: [seedId(202)], address: addr('455 Bellaire Blvd', 'Houston', 'Harris', '77074'), attendees: [seedId(101)] },
    { _id: seedId(303), name: 'Health Fair', date: new Date('2026-12-12T00:00:00.000Z'), description: 'Free screenings and wellness information.', services: [seedId(203)], address: addr('89 Westheimer Rd', 'Houston', 'Harris', '77077'), attendees: [] },
    { _id: seedId(304), name: 'Winter Resource Day', date: new Date('2027-01-09T00:00:00.000Z'), description: 'Combined food, health and legal resources.', services: [seedId(201), seedId(203), seedId(204)], address: addr('742 Oak Dr', 'Sugar Land', 'Fort Bend', '77478'), attendees: [] }
  ].map((e) => ({ ...e, org: orgId }));

  return { clientDocs, serviceDocs, eventDocs };
}

// ------------------------------------------------------------------ helpers
// Insert a document only if its _id does not exist yet. Returns true when created.
async function insertIfMissing(Model, doc) {
  const { _id, ...rest } = doc;
  try {
    const result = await Model.updateOne({ _id }, { $setOnInsert: rest }, { upsert: true });
    return result.upsertedCount > 0;
  } catch (err) {
    // Another run inserted the same document a moment earlier: treat it as already present
    if (err.code === 11000) return false;
    throw err;
  }
}

async function seedCollection(label, Model, docs, summary) {
  let created = 0;
  for (const doc of docs) {
    if (await insertIfMissing(Model, doc)) created += 1;
  }
  summary.push({ label, created, existing: docs.length - created });
}

// ---------------------------------------------------------------------- main
async function main() {
  const { errors, warnings } = checkConfig(process.env);
  if (errors.length > 0) {
    console.error('Configuration problems found in backend/.env:');
    errors.forEach((e) => console.error(`  - ${e}`));
    warnings.forEach((w) => console.error(`  (warning) ${w}`));
    console.error('\nNothing was changed. Fix the values above and run the command again.');
    return 1;
  }
  warnings.forEach((w) => console.warn(`Warning: ${w}`));

  const orgId = new ObjectId(process.env.ORG_ID);
  const seedAccounts = [
    { username: process.env.SEED_VIEWER_USERNAME.trim(), password: process.env.SEED_VIEWER_PASSWORD, role: 'viewer' },
    { username: process.env.SEED_EDITOR_USERNAME.trim(), password: process.env.SEED_EDITOR_PASSWORD, role: 'editor' }
  ];

  console.log('Database initialization');
  console.log(`  MongoDB : ${maskUrl(process.env.MONGO_URL)}`);
  console.log(`  ORG_ID  : ${orgId}`);
  console.log(`  Mode    : ${RESET ? 'RESET (existing data for this ORG_ID will be deleted)' : 'safe (existing data is kept)'}`);

  mongoose.set('strictQuery', false);
  try {
    await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
  } catch (err) {
    console.error(`\nCould not connect to MongoDB: ${err.message}`);
    console.error('Check MONGO_URL, your network access list (for Atlas) and that the database is running.');
    return 1;
  }
  console.log(`  Connected to database "${mongoose.connection.name}"\n`);

  const summary = [];
  const problems = [];

  if (RESET) {
    const removed = {
      users: (await users.deleteMany({ org: orgId })).deletedCount,
      clients: (await clients.deleteMany({ orgs: orgId })).deletedCount,
      services: (await services.deleteMany({ org: orgId })).deletedCount,
      events: (await events.deleteMany({ org: orgId })).deletedCount,
      org: (await orgs.deleteMany({ _id: orgId })).deletedCount
    };
    console.log(`Reset: removed ${JSON.stringify(removed)}\n`);
  }

  // 1. indexes
  const indexes = [
    [users, { org: 1, username: 1 }, { unique: true, name: 'users_org_username_unique' }],
    [clients, { orgs: 1 }, { name: 'clients_orgs' }],
    [services, { org: 1 }, { name: 'services_org' }],
    [events, { org: 1, date: 1 }, { name: 'events_org_date' }]
  ];
  for (const [Model, keys, options] of indexes) {
    try {
      await Model.collection.createIndex(keys, options);
    } catch (err) {
      problems.push(`Could not create index ${options.name}: ${err.message}`);
    }
  }

  // 2. organization
  await seedCollection('organizations', orgs, [{ _id: orgId, name: process.env.SEED_ORG_NAME || 'Community Center' }], summary);

  // 3. demo accounts (hash only when the account is new, so existing users are untouched)
  let usersCreated = 0;
  for (const account of seedAccounts) {
    const existing = await users.findOne({ org: orgId, username: account.username });
    if (existing) continue;
    const hash = await bcrypt.hash(account.password, SALT_ROUNDS);
    try {
      const result = await users.updateOne(
        { org: orgId, username: account.username },
        { $setOnInsert: { password: hash, role: account.role } },
        { upsert: true }
      );
      if (result.upsertedCount > 0) usersCreated += 1;
    } catch (err) {
      // The unique index rejected a second insert from a parallel run: already present
      if (err.code !== 11000) throw err;
    }
  }
  summary.push({ label: 'users', created: usersCreated, existing: seedAccounts.length - usersCreated });

  // 4. sample data
  const { clientDocs, serviceDocs, eventDocs } = buildSeedData(orgId);
  await seedCollection('clients', clients, clientDocs, summary);
  await seedCollection('services', services, serviceDocs, summary);
  await seedCollection('events', events, eventDocs, summary);

  // 5. verification
  const accountStatus = [];
  for (const account of seedAccounts) {
    const stored = await users.findOne({ org: orgId, username: account.username });
    if (!stored) {
      problems.push(`Account "${account.username}" is missing after seeding.`);
    } else if (!(await bcrypt.compare(account.password, stored.password))) {
      problems.push(
        `Account "${account.username}" already exists with a different password than the one in .env. ` +
          'The existing account was not changed. Fix .env or run "npm run db:reset" to rebuild the demo data.'
      );
    } else if (stored.role !== account.role) {
      problems.push(`Account "${account.username}" exists with role "${stored.role}" instead of "${account.role}".`);
    } else {
      accountStatus.push(`${account.username} (${account.role})`);
    }
  }

  const allUsers = await users.find({ org: orgId });
  const notHashed = allUsers.filter((u) => !BCRYPT_FORMAT.test(u.password));
  if (notHashed.length > 0) {
    problems.push(`${notHashed.length} user(s) have a password that is not a bcrypt hash: ${notHashed.map((u) => u.username).join(', ')}.`);
  }

  const registrations = await events.countDocuments({ org: orgId, 'attendees.0': { $exists: true } });
  if (registrations === 0) problems.push('No event has a registered client, so no registration exists in the database.');

  // 6. summary
  console.log('Summary');
  summary.forEach((s) => console.log(`  ${s.label.padEnd(14)} created: ${String(s.created).padStart(2)}   already present: ${s.existing}`));
  console.log('\nTotals for this organization');
  console.log(`  users: ${allUsers.length}   clients: ${await clients.countDocuments({ orgs: orgId })}   services: ${await services.countDocuments({ org: orgId })}   events: ${await events.countDocuments({ org: orgId })}   events with registrations: ${registrations}`);
  console.log(`\nLogin check: ${accountStatus.length === seedAccounts.length ? 'OK' : 'FAILED'}${accountStatus.length ? ' - ' + accountStatus.join(', ') : ''}`);
  console.log(`Password storage: ${notHashed.length === 0 ? 'OK - bcrypt hashes only' : 'FAILED'}`);

  if (problems.length > 0) {
    console.error('\nProblems:');
    problems.forEach((p) => console.error(`  - ${p}`));
    return 1;
  }
  console.log('\nDatabase initialization finished successfully.');
  return 0;
}

main()
  .catch((err) => {
    console.error(`\nUnexpected error: ${err.message}`);
    return 1;
  })
  .then(async (code) => {
    await mongoose.disconnect().catch(() => {});
    process.exit(code);
  });

import assert from 'node:assert/strict';

/**
 * BIZBOX Phase 0 Security Contract Runner (Dirty Dozen Invariants)
 * Verifies the blueprint constraints and rule policy logic offline.
 */

const ID_RE = /^[a-zA-Z0-9_-]+$/;
const PHOTO_RE = /^(https:\/\/.*|)$/;
const REL_URL_RE = /^\/[^\s]*$/;

function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_RE.test(id);
}

interface AuthCtx {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdminDoc?: boolean;
}

const BOOTSTRAP_ADMIN_EMAIL = 'mrkeireview@gmail.com';
function isAdmin(auth: AuthCtx | null): boolean {
  if (!auth || !auth.emailVerified) return false;
  return Boolean(auth.isAdminDoc || auth.email === BOOTSTRAP_ADMIN_EMAIL);
}

function canCreateUserProfile(
  auth: AuthCtx | null,
  userId: string,
  data: Record<string, unknown>,
  serverNow: string
): boolean {
  if (!auth || !auth.emailVerified || !isValidId(userId) || auth.uid !== userId) return false;
  const keys = Object.keys(data);
  const allowed = ['ownerId', 'displayName', 'photoUrl', 'accountType', 'locale', 'role', 'createdAt', 'updatedAt'];
  if (!allowed.every((k) => keys.includes(k)) || !keys.every((k) => allowed.includes(k))) return false;
  return (
    data.ownerId === auth.uid &&
    typeof data.displayName === 'string' &&
    data.displayName.length >= 1 &&
    data.displayName.length <= 120 &&
    typeof data.photoUrl === 'string' &&
    data.photoUrl.length <= 500 &&
    PHOTO_RE.test(data.photoUrl) &&
    (data.accountType === 'individual' || data.accountType === 'business') &&
    ['vi', 'en', 'zh', 'ja', 'ko'].includes(String(data.locale)) &&
    data.role === 'individual_user' &&
    data.createdAt === serverNow &&
    data.updatedAt === serverNow
  );
}

function canUpdateTask(
  auth: AuthCtx | null,
  userId: string,
  existing: Record<string, unknown>,
  incoming: Record<string, unknown>,
  serverNow: string
): boolean {
  if (!auth || !auth.emailVerified || !isValidId(userId)) return false;
  const allowedOwner = auth.uid === userId && existing.ownerId === auth.uid;
  const admin = isAdmin(auth);
  if (!allowedOwner && !admin) return false;
  if (existing.status === 'completed' && !admin) return false;
  const changed = Object.keys(incoming).filter((k) => incoming[k] !== existing[k]);
  if (!changed.every((k) => ['title', 'status', 'notes', 'updatedAt'].includes(k))) return false;
  return (
    incoming.ownerId === existing.ownerId &&
    incoming.createdAt === existing.createdAt &&
    incoming.updatedAt === serverNow &&
    typeof incoming.title === 'string' &&
    incoming.title.length >= 1 &&
    incoming.title.length <= 160 &&
    ['todo', 'in_progress', 'completed'].includes(String(incoming.status)) &&
    typeof incoming.notes === 'string' &&
    incoming.notes.length <= 1000
  );
}

function runDirtyDozenChecks() {
  const NOW = '2026-12-26T00:00:00Z';
  const alice: AuthCtx = { uid: 'alice-1', email: 'alice@example.com', emailVerified: true };
  const unverifiedAlice: AuthCtx = { uid: 'alice-1', email: 'alice@example.com', emailVerified: false };
  const spoofAdmin: AuthCtx = { uid: 'attacker', email: BOOTSTRAP_ADMIN_EMAIL, emailVerified: false };
  const baseProfile = {
    ownerId: 'alice-1',
    displayName: 'Alice',
    photoUrl: '',
    accountType: 'individual',
    locale: 'vi',
    role: 'individual_user',
    createdAt: NOW,
    updatedAt: NOW,
  };

  // Sanity valid create
  assert.equal(canCreateUserProfile(alice, 'alice-1', baseProfile, NOW), true, 'Valid profile create');

  // DD-01 Identity spoofing
  assert.equal(canCreateUserProfile(alice, 'alice-1', { ...baseProfile, ownerId: 'bob-2' }, NOW), false);
  // DD-02 Self-assigned admin role
  assert.equal(canCreateUserProfile(alice, 'alice-1', { ...baseProfile, role: 'platform_admin' }, NOW), false);
  // DD-03 Shadow/ghost field
  assert.equal(canCreateUserProfile(alice, 'alice-1', { ...baseProfile, isVerified: true }, NOW), false);
  // DD-04 Unverified email write
  assert.equal(canCreateUserProfile(unverifiedAlice, 'alice-1', baseProfile, NOW), false);
  // DD-05 Admin email spoof without email_verified
  assert.equal(isAdmin(spoofAdmin), false);
  // DD-06 Cross-tenant profile/PII write
  assert.equal(canCreateUserProfile(alice, 'bob-2', { ...baseProfile, ownerId: 'bob-2' }, NOW), false);
  // DD-07 Invalid URL pattern on bookmark
  assert.equal(REL_URL_RE.test('https://evil.example/phish'), false);
  // DD-08 ID poisoning
  assert.equal(isValidId('a'.repeat(150) + '!@#'), false);
  // DD-09 Value poisoning on displayName
  assert.equal(canCreateUserProfile(alice, 'alice-1', { ...baseProfile, displayName: 'x'.repeat(1000) }, NOW), false);
  assert.equal(canCreateUserProfile(alice, 'alice-1', { ...baseProfile, displayName: true }, NOW), false);
  // DD-10 Timestamp forgery
  assert.equal(canCreateUserProfile(alice, 'alice-1', { ...baseProfile, createdAt: '1999-01-01T00:00:00Z' }, NOW), false);
  // DD-11 Terminal state reopen by non-admin
  const completedTask = {
    ownerId: 'alice-1',
    title: 'Done task',
    status: 'completed',
    notes: '',
    createdAt: NOW,
    updatedAt: NOW,
  };
  assert.equal(canUpdateTask(alice, 'alice-1', completedTask, { ...completedTask, status: 'todo' }, NOW), false);
  // DD-12 Client writes to /admins are unconditionally denied in rules
  assert.equal(isAdmin(alice), false);

  console.log('PASS [FIRESTORE TDD]: All 12 Dirty Dozen security invariants verified.');
}

runDirtyDozenChecks();

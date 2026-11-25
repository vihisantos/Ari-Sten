import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthenticatedDatabase } from '../src/security/authenticated-database.ts';

function fixture() {
  const calls = [];
  let next = 0;
  const deps = {
    open: async () => { const db = { id: ++next }; calls.push('open:' + db.id); return db; },
    migrate: async db => { calls.push('migrate:' + db.id); },
    close: async db => { calls.push('close:' + db.id); },
  };
  return { deps, calls };
}
test('locked access denied; authenticated session migrates once and reuses handle', async () => {
  const f = fixture();
  const db = createAuthenticatedDatabase(f.deps);
  await assert.rejects(db.get());
  await assert.rejects(db.activate(() => false));
  assert.deepEqual(f.calls, []);
  await db.activate(() => true);
  assert.equal(await db.get(), await db.get());
  assert.deepEqual(f.calls, ['open:1', 'migrate:1']);
  db.revoke();
  await assert.rejects(db.get());
  await db.activate(() => true);
  assert.deepEqual(f.calls, ['open:1', 'migrate:1', 'close:1', 'open:2', 'migrate:2']);
});
test('revocation while opening closes stale handle before next session', async () => {
  const f = fixture();
  let finish;
  f.deps.open = () => new Promise(resolve => { finish = resolve; });
  const db = createAuthenticatedDatabase(f.deps);
  const opening = db.activate(() => true);
  const rejected = assert.rejects(opening);
  await Promise.resolve();
  db.revoke();
  await assert.rejects(db.get());
  finish({ id: 1 });
  await rejected;
  assert.deepEqual(f.calls, ['close:1']);
});
test('migration failure closes connection; no plaintext fallback', async () => {
  const f = fixture();
  f.deps.migrate = async () => { throw new Error('native secret'); };
  const db = createAuthenticatedDatabase(f.deps);
  await assert.rejects(db.activate(() => true), /Armazenamento seguro/);
  await assert.rejects(db.get());
  assert.deepEqual(f.calls, ['open:1', 'close:1']);
});
test('close failure prevents subsequent sessions from opening', async () => {
  const f = fixture();
  f.deps.close = async () => { throw new Error('native'); };
  const db = createAuthenticatedDatabase(f.deps);
  await db.activate(() => true);
  db.revoke();
  await assert.rejects(db.activate(() => true));
  await assert.rejects(db.get());
  assert.deepEqual(f.calls, ['open:1', 'migrate:1']);
});
test('expired authorization denies access immediately', async () => {
  const f = fixture();
  let active = true;
  const db = createAuthenticatedDatabase(f.deps);
  await db.activate(() => active);
  active = false;
  await assert.rejects(db.get());
  await db.activate(() => true);
  assert.deepEqual(f.calls, ['open:1', 'migrate:1', 'close:1', 'open:2', 'migrate:2']);
});

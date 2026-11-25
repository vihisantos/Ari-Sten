import test from 'node:test';
import assert from 'node:assert/strict';
import { createEncryptedStorage } from '../src/security/encrypted-storage.ts';

function fixture() {
  const calls = [];
  const db = { id: 'connection' };
  const deps = {
    getKey: async () => { calls.push('key'); return 'a'.repeat(64); },
    open: async () => { calls.push('open'); return db; },
    initialize: async (handle, secret) => {
      assert.equal(handle, db);
      assert.equal(secret, 'a'.repeat(64));
      calls.push('initialize');
    },
    close: async handle => { assert.equal(handle, db); calls.push('close'); },
  };
  return { deps, calls, db };
}

test('key precedes opening and verification precedes returning the connection', async () => {
  const { deps, calls, db } = fixture();
  const store = createEncryptedStorage(deps);
  assert.deepEqual(await Promise.all([store.open(), store.open()]), [db, db]);
  assert.deepEqual(calls, ['key', 'open', 'initialize']);
});

test('key failure and malformed key never open a database', async () => {
  for (const getKey of [async () => { throw new Error('sensitive'); }, async () => 'bad']) {
    const { deps, calls } = fixture();
    await assert.rejects(() => createEncryptedStorage({ ...deps, getKey }).open(), /armazenamento seguro/);
    assert.deepEqual(calls, []);
  }
});

test('failed verification closes the connection and permits a subsequent retry', async () => {
  const { deps, calls, db } = fixture();
  let fail = true;
  const original = deps.initialize;
  deps.initialize = async (...args) => {
    await original(...args);
    if (fail) throw new Error('native error: ' + 'a'.repeat(64));
  };
  const store = createEncryptedStorage(deps);
  await assert.rejects(() => store.open(), error => !error.message.includes('a'.repeat(64)));
  assert.deepEqual(calls, ['key', 'open', 'initialize', 'close']);
  fail = false;
  assert.equal(await store.open(), db);
});

test('open and close failures are sanitized; no unkeyed fallback exists', async () => {
  const { deps, calls } = fixture();
  await assert.rejects(() => createEncryptedStorage({ ...deps, open: async () => { throw new Error('sensitive'); } }).open(), error => !error.message.includes('sensitive'));
  assert.deepEqual(calls, ['key']);
  await assert.rejects(() => createEncryptedStorage({
    ...deps,
    initialize: async () => { throw new Error('sensitive'); },
    close: async () => { throw new Error('sensitive'); },
  }).open(), error => !error.message.includes('sensitive'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeviceKeyProvider } from '../src/security/device-key-lifecycle.ts';

function fixture(presence = 'absent', initial = null) {
  let secret = initial;
  let writes = 0;
  let random = 0;
  const deps = {
    readSecret: async () => secret,
    writeSecret: async value => { writes++; secret = value; },
    databasePresence: async () => presence,
    randomBytes: async length => { random++; return new Uint8Array(length).fill(42); },
  };
  return { deps, counts: () => ({ writes, random }) };
}
test('first launch generates 32 bytes, persists and verifies one key for concurrent calls', async () => {
  const f = fixture();
  const provider = createDeviceKeyProvider(f.deps);
  const keys = await Promise.all([provider.getOrCreate(), provider.getOrCreate(), provider.getOrCreate()]);
  assert.deepEqual(keys, Array(3).fill('2a'.repeat(32)));
  assert.deepEqual(f.counts(), { writes: 1, random: 1 });
  assert.equal(await provider.getOrCreate(), keys[0]);
  assert.deepEqual(f.counts(), { writes: 1, random: 1 });
});
test('lost key with existing or uncertain database never generates or writes a new key', async () => {
  for (const presence of ['present', 'unknown']) {
    const f = fixture(presence);
    await assert.rejects(() => createDeviceKeyProvider(f.deps).getOrCreate(), /recuperação segura/);
    assert.deepEqual(f.counts(), { writes: 0, random: 0 });
  }
});
test('existing valid key is reused and malformed key is never overwritten', async () => {
  const valid = fixture('present', 'a'.repeat(64));
  assert.equal(await createDeviceKeyProvider(valid.deps).getOrCreate(), 'a'.repeat(64));
  const bad = fixture('absent', 'bad');
  await assert.rejects(() => createDeviceKeyProvider(bad.deps).getOrCreate());
  assert.deepEqual(bad.counts(), { writes: 0, random: 0 });
});
test('storage failure, invalid entropy, and unconfirmed writes fail closed', async () => {
  const storage = fixture();
  storage.deps.writeSecret = async () => { throw new Error('sensitive detail'); };
  await assert.rejects(() => createDeviceKeyProvider(storage.deps).getOrCreate(), error => !error.message.includes('sensitive detail'));
  const entropy = fixture();
  entropy.deps.randomBytes = async () => new Uint8Array(31);
  await assert.rejects(() => createDeviceKeyProvider(entropy.deps).getOrCreate());
  assert.equal(entropy.counts().writes, 0);
  const unconfirmed = fixture();
  unconfirmed.deps.writeSecret = async () => {};
  await assert.rejects(() => createDeviceKeyProvider(unconfirmed.deps).getOrCreate());
});
test('database appearing during generation prevents key creation', async () => {
  const f = fixture();
  let calls = 0;
  f.deps.databasePresence = async () => ++calls === 1 ? 'absent' : 'present';
  await assert.rejects(() => createDeviceKeyProvider(f.deps).getOrCreate());
  assert.equal(f.counts().writes, 0);
});

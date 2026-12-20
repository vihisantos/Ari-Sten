import test from 'node:test';
import assert from 'node:assert/strict';
import * as crypto from 'node:crypto';
import { Buffer } from 'node:buffer';
import { createCryptoSpike, toQuickCryptoArgon2Parameters } from '../src/backup/crypto-spike-core.ts';

const testParameters = { memoryKiB: 8_192, passes: 1, parallelism: 1 };
const provider = {
  randomBytes: size => crypto.randomBytes(size),
  from: (value, encoding) => Buffer.from(value, encoding),
  concat: values => Buffer.concat(values),
  argon2: (algorithm, params, callback) => crypto.argon2(algorithm, params, callback),
  createCipheriv: (...args) => crypto.createCipheriv(...args),
  createDecipheriv: (...args) => crypto.createDecipheriv(...args),
};

function createHarness() {
  return createCryptoSpike(provider, testParameters);
}

test('Argon2id + AES-256-GCM round-trip with authenticated metadata', async () => {
  const harness = createHarness();
  const plaintext = Buffer.from('synthetic Ari Sten crypto spike payload');
  const envelope = await harness.encryptProbe('synthetic-test-password', plaintext);
  const decrypted = await harness.decryptProbe('synthetic-test-password', envelope);

  assert.equal(envelope.format, 'ARI-CRYPTO-SPIKE');
  assert.equal(envelope.kdf, 'argon2id');
  assert.equal(envelope.memoryKiB, testParameters.memoryKiB);
  assert.equal(envelope.passes, testParameters.passes);
  assert.deepEqual(decrypted, plaintext);
});

test('rejects a wrong password without returning plaintext', async () => {
  const harness = createHarness();
  const envelope = await harness.encryptProbe(
    'synthetic-test-password',
    Buffer.from('not clinical data'),
  );

  await assert.rejects(
    harness.decryptProbe('incorrect-test-password', envelope),
    /authentication failed/,
  );
});

test('rejects ciphertext, tag, IV and authenticated-header tampering', async () => {
  const harness = createHarness();
  const envelope = await harness.encryptProbe(
    'synthetic-test-password',
    Buffer.from('tamper test'),
  );

  const changedCiphertext = { ...envelope, ciphertext: envelope.ciphertext.slice(0, -4) + 'AAAA' };
  await assert.rejects(harness.decryptProbe('synthetic-test-password', changedCiphertext));

  const truncatedCiphertext = { ...envelope, ciphertext: envelope.ciphertext.slice(0, -8) };
  await assert.rejects(harness.decryptProbe('synthetic-test-password', truncatedCiphertext));

  const changedTag = { ...envelope, tag: Buffer.alloc(16, 7).toString('base64') };
  await assert.rejects(harness.decryptProbe('synthetic-test-password', changedTag));

  const changedIv = { ...envelope, iv: Buffer.alloc(12, 9).toString('base64') };
  await assert.rejects(harness.decryptProbe('synthetic-test-password', changedIv));

  const changedHeader = { ...envelope, passes: envelope.passes + 1 };
  await assert.rejects(harness.decryptProbe('synthetic-test-password', changedHeader), /invalid/i);
});

test('rejects invalid KDF parameters and malformed envelope before derivation', async () => {
  assert.throws(
    () => createCryptoSpike(provider, { memoryKiB: 1, passes: 1, parallelism: 1 }),
    /outside the approved test bounds/,
  );

  const harness = createHarness();
  const envelope = await harness.encryptProbe('synthetic-test-password', Buffer.from('x'));
  await assert.rejects(
    harness.decryptProbe('synthetic-test-password', { ...envelope, salt: 'not-base64!' }),
    /salt/,
  );
});

test('uses fresh salt and nonce for each encryption', async () => {
  const harness = createHarness();
  const first = await harness.encryptProbe('synthetic-test-password', Buffer.from('same'));
  const second = await harness.encryptProbe('synthetic-test-password', Buffer.from('same'));

  assert.notEqual(first.salt, second.salt);
  assert.notEqual(first.iv, second.iv);
});

test('rejects passwords larger than the bounded UTF-8 input size', async () => {
  const harness = createHarness();
  await assert.rejects(
    harness.encryptProbe('x'.repeat(1025), Buffer.from('payload')),
    /1024 UTF-8 bytes/,
  );
});

test('matches the Argon2id v1.3 test vector from RFC 9106 section 5.3', () => {
  const actual = crypto.argon2Sync('argon2id', {
    message: Buffer.alloc(32, 1),
    nonce: Buffer.alloc(16, 2),
    parallelism: 4,
    tagLength: 32,
    memory: 32,
    passes: 3,
    secret: Buffer.alloc(8, 3),
    associatedData: Buffer.alloc(12, 4),
  });

  assert.equal(
    actual.toString('hex'),
    '0d640df58d78766c08c037a34a8b53c9d01ef0452d75b65eb52520e96b01e659',
  );
});

test('preserves password bytes after an embedded NUL byte', async () => {
  const harness = createHarness();
  const plaintext = Buffer.from('synthetic NUL boundary test');
  const envelope = await harness.encryptProbe('prefix\0suffix', plaintext);

  assert.deepEqual(await harness.decryptProbe('prefix\0suffix', envelope), plaintext);
  await assert.rejects(harness.decryptProbe('prefix', envelope), /authentication failed/);
});

test('maps core Argon2 parameters to the react-native-quick-crypto API contract', () => {
  const message = Buffer.from('synthetic password');
  const salt = Buffer.alloc(16, 3);
  const mapped = toQuickCryptoArgon2Parameters({
    message, nonce: salt, memory: 65_536, passes: 3, parallelism: 4, tagLength: 32,
  });
  assert.deepEqual(mapped, {
    pass: message, salt, memoryCost: 65_536, timeCost: 3, parallelism: 4, hashLength: 32,
  });
  for (const key of ['message', 'nonce', 'memory', 'passes', 'tagLength']) {
    assert.equal(key in mapped, false);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { requireNativeSqlCipher, verifyKeyedConnection, initializeKeyedConnection } from '../src/security/sqlcipher-native.ts';

const config = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));

test('SQLCipher is requested for native builds, Android cloud auto-backup is disabled', () => {
  assert.ok(config.expo.plugins.some(plugin => Array.isArray(plugin)
    && plugin[0] === 'expo-sqlite' && plugin[1]?.useSQLCipher === true));
  assert.equal(config.expo.android.allowBackup, false);
});

test('native cipher capability is fail closed for plaintext builds', async () => {
  const db = { getFirstAsync: async () => null };
  await assert.rejects(() => requireNativeSqlCipher(db), /SQLCipher indisponível/);
  const badDb = { getFirstAsync: async () => ({cipher_version: '  '}) };
  await assert.rejects(() => requireNativeSqlCipher(badDb), /SQLCipher indisponível/);
  const cipherDb = { getFirstAsync: async () => ({ cipher_version: '4.6.1' }) };
  assert.equal(await requireNativeSqlCipher(cipherDb), '4.6.1');
});

test('keyed connection must query native capability before sqlite_master', async () => {
  const order = [];
  const db = { getFirstAsync: async (sql) => {
    order.push(sql);
    if (sql === 'PRAGMA cipher_version') return { cipher_version: '4.6.1' };
    if (sql.includes('sqlite_master')) return { count: 5 };
    throw new Error('Unexpected SQL');
  }};
  await verifyKeyedConnection(db);
  assert.equal(order.length, 2);
  assert.equal(order[0], 'PRAGMA cipher_version');
  assert.match(order[1], /sqlite_master/);
  await assert.rejects(() => verifyKeyedConnection({ getFirstAsync: async () => null }), /SQLCipher indisponível/);
});

test('native SQLCipher readiness is not mistaken for completed encryption', () => {
  const patients = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
  assert.match(patients, /open: openNativeEncryptedDatabase/);
  assert.doesNotMatch(patients, /openDatabaseAsync/);
  assert.doesNotMatch(patients, /PRAGMA key/);
});

test('fresh keyed connection validates native support before applying key and verifying schema', async () => {
  const secret = 'a'.repeat(64);
  const calls = [];
  const db = {
    getFirstAsync: async (sql) => {
      calls.push(sql);
      if (sql === 'PRAGMA cipher_version') return { cipher_version: '4.6.1' };
      if (sql.includes('sqlite_master')) return { count: 0 };
      throw new Error('unexpected query');
    },
    execAsync: async (sql) => { calls.push(sql); },
  };
  await initializeKeyedConnection(db, secret);
  assert.deepEqual(calls, ['PRAGMA cipher_version', "PRAGMA key = '" + secret + "';", 'PRAGMA cipher_version', 'SELECT count(*) AS count FROM sqlite_master']);
});
test('invalid key and absent cipher never issue the key command', async () => {
  const calls = [];
  const db = {
    getFirstAsync: async (sql) => { calls.push(sql); return null; },
    execAsync: async (sql) => { calls.push(sql); },
  };
  for (const invalid of ['', '1234', 'g'.repeat(64), 'a'.repeat(63) + "'"]) {
    await assert.rejects(() => initializeKeyedConnection(db, invalid), /Chave local inválida/);
  }
  assert.deepEqual(calls, []);
  await assert.rejects(() => initializeKeyedConnection(db, 'a'.repeat(64)), /Não foi possível inicializar/);
  assert.deepEqual(calls, ['PRAGMA cipher_version']);
});
test('native errors are sanitized and a wrong key never becomes success', async () => {
  const secret = 'b'.repeat(64);
  const db = {
    getFirstAsync: async (sql) => {
      if (sql === 'PRAGMA cipher_version') return { cipher_version: '4.6.1' };
      throw new Error('driver error: ' + secret);
    },
    execAsync: async () => {},
  };
  await assert.rejects(() => initializeKeyedConnection(db, secret), error => {
    assert.match(error.message, /Não foi possível inicializar/);
    assert.ok(!error.message.includes(secret));
    return true;
  });
});

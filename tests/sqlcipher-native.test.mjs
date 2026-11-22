import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { requireNativeSqlCipher, verifyKeyedConnection } from '../src/security/sqlcipher-native.ts';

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
  assert.match(patients, /openDatabaseAsync\(DATABASE_NAME\)/);
  assert.doesNotMatch(patients, /PRAGMA key/);
});

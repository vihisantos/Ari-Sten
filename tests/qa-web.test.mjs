import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { runBrowserCryptoProbe } from '../qa-web/crypto-probe.mjs';

test('browser QA passes AES-GCM round-trip, NUL password and tamper rejection', async () => {
  const results = await runBrowserCryptoProbe({ cryptoApi: webcrypto, iterations: 10_000 });
  assert.equal(results.length, 3);
  assert.deepEqual(results.map(result => result.status), ['passed', 'passed', 'passed']);
});

test('browser QA refuses unsupported crypto APIs', async () => {
  await assert.rejects(
    runBrowserCryptoProbe({ cryptoApi: {}, iterations: 10_000 }),
    /Web Crypto API indisponível/,
  );
});

test('browser QA enforces safe iteration bounds', async () => {
  await assert.rejects(
    runBrowserCryptoProbe({ cryptoApi: webcrypto, iterations: 1 }),
    /iterações fora do limite/,
  );
  await assert.rejects(
    runBrowserCryptoProbe({ cryptoApi: webcrypto, iterations: 210_001 }),
    /iterações fora do limite/,
  );
});

test('web QA is static, local-only and clearly distinguishes PBKDF2 from Argon2id', () => {
  const html = readFileSync(new URL('../qa-web/index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../qa-web/app.mjs', import.meta.url), 'utf8');
  const crypto = readFileSync(new URL('../qa-web/crypto-probe.mjs', import.meta.url), 'utf8');
  assert.match(html, /PBKDF2 não é Argon2id/);
  assert.match(html, /Somente dados sintéticos/);
  assert.match(crypto, /PBKDF2/);
  assert.match(crypto, /AES-GCM/);
  assert.doesNotMatch(app, /fetch\s*\(|localStorage|sessionStorage|indexedDB/);
  assert.doesNotMatch(crypto, /fetch\s*\(|localStorage|sessionStorage|indexedDB/);
});

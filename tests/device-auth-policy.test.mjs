import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticateDevice, deviceAuthOptions } from '../src/security/device-auth-policy.ts';

test('native authenticator requests strong biometrics and permits device credential fallback', async () => {
  assert.equal(await authenticateDevice(async options => {
    assert.equal(options.biometricsSecurityLevel, 'strong');
    assert.equal(options.disableDeviceFallback, false);
    assert.deepEqual(options, deviceAuthOptions);
    return { success: true };
  }), true);
});

test('cancellation, denial and native failures never authorize a session', async () => {
  assert.equal(await authenticateDevice(async () => ({ success: false })), false);
  assert.equal(await authenticateDevice(async () => { throw new Error('native failure'); }), false);
  assert.equal(await authenticateDevice(async () => ({ success: 'true' })), false);
});

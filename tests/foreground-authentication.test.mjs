import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticateInForeground, revokeOnBackground } from '../src/security/foreground-authentication.ts';
import { createLocalSession } from '../src/security/local-session.ts';

function fixture() {
  let now = 0, active = true, current = true;
  const deps = {
    now: () => now, isActive: () => active, isCurrent: () => current,
    authenticate: async () => true,
    wait: async ms => { now += ms; },
  };
  return { deps, setActive: v => { active = v; }, setCurrent: v => { current = v; }, advance: ms => { now += ms; } };
}
test('PIN Activity may background a locked challenge; native success on return opens the session', async () => {
  const f = fixture();
  let finish;
  f.deps.authenticate = () => new Promise(resolve => { finish = resolve; });
  const session = createLocalSession({ now: f.deps.now, idleTimeoutMs: 300000, authenticate: () => authenticateInForeground(f.deps) });
  const pending = session.unlock();
  await Promise.resolve();
  f.setActive(false);
  revokeOnBackground(session, true);
  assert.equal(session.isUnlocked(), false);
  f.setActive(true);
  finish(true);
  assert.equal(await pending, true);
  assert.equal(session.isUnlocked(), true);
  f.setActive(false);
  revokeOnBackground(session, true);
  assert.equal(session.isUnlocked(), false);
});
test('successful callback before foreground waits briefly without granting background access', async () => {
  const f = fixture();
  f.deps.authenticate = async () => { f.setActive(false); return true; };
  let waited = 0;
  f.deps.wait = async ms => { f.advance(ms); waited++; f.setActive(true); };
  assert.equal(await authenticateInForeground(f.deps), true);
  assert.equal(waited, 1);
});
test('denial, native exception, inactive start and cancelled challenge fail closed', async () => {
  for (const auth of [async () => false, async () => { throw new Error('native'); }, async () => 'true']) {
    const f = fixture();
    f.deps.authenticate = auth;
    assert.equal(await authenticateInForeground(f.deps), false);
  }
  const f = fixture();
  f.setActive(false);
  assert.equal(await authenticateInForeground(f.deps), false);
  f.setActive(true);
  f.deps.authenticate = async () => { f.setCurrent(false); return true; };
  assert.equal(await authenticateInForeground(f.deps), false);
});
test('no foreground return, stale callback and suspended timer cannot unlock', async () => {
  const f = fixture();
  f.deps.authenticate = async () => { f.setActive(false); return true; };
  assert.equal(await authenticateInForeground(f.deps), false);
  f.setActive(true);
  f.deps.authenticate = async () => { f.advance(120000); return true; };
  assert.equal(await authenticateInForeground(f.deps), false);
  f.deps.authenticate = async () => { f.setActive(false); return true; };
  f.deps.wait = async () => { f.advance(3000); f.setActive(true); };
  assert.equal(await authenticateInForeground(f.deps), false);
});
test('explicit session revocation still invalidates a late native success', async () => {
  const f = fixture();
  let finish;
  f.deps.authenticate = () => new Promise(resolve => { finish = resolve; });
  const session = createLocalSession({ now: f.deps.now, idleTimeoutMs: 300000, authenticate: () => authenticateInForeground(f.deps) });
  const pending = session.unlock();
  await Promise.resolve();
  session.lock();
  finish(true);
  assert.equal(await pending, false);
  assert.equal(session.isUnlocked(), false);
});

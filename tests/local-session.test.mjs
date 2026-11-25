import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalSession } from '../src/security/local-session.ts';

test('session starts locked and expires after actual inactivity', async () => {
  let now = 10;
  const session = createLocalSession({ now: () => now, idleTimeoutMs: 100, authenticate: async () => true });
  assert.equal(session.isUnlocked(), false);
  assert.equal(session.recordActivity(), false);
  assert.equal(await session.unlock(), true);
  now = 109;
  assert.equal(session.recordActivity(), true);
  now = 209;
  assert.equal(session.isUnlocked(), false);
  assert.equal(session.recordActivity(), false);
});
test('denial and errors never unlock a session', async () => {
  for (const authenticate of [async () => false, async () => { throw new Error('native failure'); }]) {
    const session = createLocalSession({ now: () => 0, idleTimeoutMs: 100, authenticate });
    assert.equal(await session.unlock(), false);
    assert.equal(session.isUnlocked(), false);
  }
});
test('concurrent unlocks share a prompt and background cancels delayed success', async () => {
  let finish;
  let prompts = 0;
  const session = createLocalSession({
    now: () => 0, idleTimeoutMs: 100,
    authenticate: () => { prompts++; return new Promise(resolve => { finish = resolve; }); },
  });
  const a = session.unlock();
  const b = session.unlock();
  await Promise.resolve();
  assert.equal(prompts, 1);
  session.onBackground();
  finish(true);
  assert.deepEqual(await Promise.all([a, b]), [false, false]);
  assert.equal(session.isUnlocked(), false);
});
test('old authentication cannot clear or authorize a newer attempt', async () => {
  const finishes = [];
  const session = createLocalSession({
    now: () => 0, idleTimeoutMs: 100,
    authenticate: () => new Promise(resolve => { finishes.push(resolve); }),
  });
  const old = session.unlock();
  await Promise.resolve();
  session.lock();
  const fresh = session.unlock();
  await Promise.resolve();
  finishes[0](true);
  assert.equal(await old, false);
  assert.equal(session.isUnlocked(), false);
  const duplicate = session.unlock();
  assert.equal(duplicate, fresh);
  finishes[1](true);
  assert.equal(await fresh, true);
  session.onBackground();
  assert.equal(session.isUnlocked(), false);
});
test('backwards clock or nonfinite time locks rather than extends access', async () => {
  let now = 100;
  const session = createLocalSession({ now: () => now, idleTimeoutMs: 100, authenticate: async () => true });
  assert.equal(await session.unlock(), true);
  now = 99;
  assert.equal(session.isUnlocked(), false);
  now = Number.NaN;
  assert.equal(await session.unlock(), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createAutosaveQueue, setAssessmentNavigationBlocked, isAssessmentNavigationBlocked } from '../src/assessment/autosave-queue.ts';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

test('rapid edits write in submission order and cannot overwrite newer text', async () => {
  const q = createAutosaveQueue();
  const writes = [];
  let release;
  const first = q.enqueue('a', async value => { await new Promise(resolve => { release = resolve; }); writes.push(value); });
  const second = q.enqueue('abc', async value => { writes.push(value); });
  assert.equal(q.isPending(), true);
  await Promise.resolve();
  assert.deepEqual(writes, []);
  release();
  await Promise.all([first, second]);
  assert.deepEqual(writes, ['a', 'abc']);
  assert.equal(q.isPending(), false);
});
test('failed write does not poison subsequent snapshots', async () => {
  const q = createAutosaveQueue();
  const rejected = assert.rejects(q.enqueue('a', async () => { throw new Error('disk'); }));
  let last = '';
  await q.enqueue('ab', async value => { last = value; });
  await rejected;
  assert.equal(last, 'ab');
});
test('navigation remains blocked until every owner releases its guard', () => {
  const a = {}, b = {};
  setAssessmentNavigationBlocked(a, true);
  setAssessmentNavigationBlocked(b, true);
  setAssessmentNavigationBlocked(a, false);
  assert.equal(isAssessmentNavigationBlocked(), true);
  setAssessmentNavigationBlocked(b, false);
  assert.equal(isAssessmentNavigationBlocked(), false);
});
test('typing submits full snapshots without waiting for blur and global tabs honor guard', () => {
  const ui = readFileSync(new URL('../src/components/PatientAssessmentScreen.tsx', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
  assert.match(ui, /onChangeText=\{value => saveText/);
  assert.match(ui, /revision.current !== ticket/);
  assert.match(ui, /db !== dbAtEdit/);
  assert.match(app, /if \(isAssessmentNavigationBlocked\(\)\)/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { socioFields, normalizeSocioAnswer, encodeSocioAnswer, decodeSocioAnswer } from '../src/assessment/socio-qa-fields.ts';

test('all previously locked numbered questions have source-derived fields', () => {
  for (const q of [1,3,4,6,11,14,27]) assert.ok(socioFields(q, []).length);
});
test('conditional values are removed when the triggering choice is removed', () => {
  assert.equal(socioFields(8, ['Sim'])[0].id, 'count');
  assert.deepEqual(normalizeSocioAnswer(8, ['Não'], { count: '2' }), { selections: ['Não'], fields: {} });
});
test('legacy alternatives survive and new fields round trip without migration', () => {
  assert.deepEqual(decodeSocioAnswer(2, ['Outro']), { selections: ['Outro'], fields: {} });
  const value = normalizeSocioAnswer(11, [], { years: '2', months: '4' });
  assert.deepEqual(decodeSocioAnswer(11, encodeSocioAnswer(value)), value);
});
test('unknown fields and oversized values are rejected on restoration', () => {
  assert.throws(() => decodeSocioAnswer(8, { version: 1, selections: ['Não'], fields: { count: '2' } }));
  assert.throws(() => normalizeSocioAnswer(1, [], { initials: 'x'.repeat(501) }));
});

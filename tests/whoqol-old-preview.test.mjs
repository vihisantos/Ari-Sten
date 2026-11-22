import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/assessment/whoqol-old.ts');
const visual = read('src/components/WhoqolOldPreview.tsx');
const nav = read('src/components/AssessmentPreview.tsx');

test('WHOQOL-OLD source includes 24 ordered questions and correct page ranges', () => {
  const ids = [...source.matchAll(/"id": "whoqol-q(\d\d)"/g)].map(m => Number(m[1]));
  assert.deepEqual(ids, Array.from({ length: 24 }, (_, i) => i + 1));
  const pages = [...source.matchAll(/"page": (49|50)/g)].map(m => Number(m[1]));
  assert.deepEqual(pages, [...Array(13).fill(49), ...Array(11).fill(50)]);
  assert.match(source, /"number": 14,[\s\S]*?"page": 50/);
  assert.match(source, /"number": 24/);
  assert.match(source, /clinicalScoringEnabled: false/);
  assert.match(source, /reviewedAgainstImages: false/);
});

test('each question retains five exact, numbered choices and distinct scales', () => {
  const questions = [...source.matchAll(/"id": "whoqol-q\d\d",[\s\S]*?"scale": "(extent|satisfaction|happiness|senses)",[\s\S]*?"options": \[([\s\S]*?)\]/g)];
  assert.equal(questions.length, 24);
  for (const [, , body] of questions) {
    const values = [...body.matchAll(/"([^"]*?\((\d)\))"/g)];
    assert.equal(values.length, 5);
    assert.deepEqual(values.map(x => Number(x[2])), [1, 2, 3, 4, 5]);
  }
  assert.deepEqual(questions.map(x => x[1]).slice(14, 18), Array(4).fill('satisfaction'));
  assert.equal(questions[18][1], 'happiness');
  assert.equal(questions[19][1], 'senses');
  assert.ok(questions.slice(20).every(x => x[1] === 'extent'));
  for (const line of ['Muito insatisfeito (1)', 'Muito infeliz (1)', 'Nem ruim nem boa (3)', 'Extremamente (5)']) assert.ok(source.includes(line));
});

test('scanned page 49 and 50 originals are included as genuine JPEGs offline', () => {
  for (const page of [49, 50]) {
    const image = read('src/assessment/whoqol-old-original-' + page + '.ts');
    const match = image.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
    assert.ok(match);
    const bytes = Buffer.from(match[1], 'base64');
    assert.ok(bytes.length > 250000);
    assert.equal(bytes[0], 0xff);
    assert.equal(bytes[1], 0xd8);
  }
  assert.match(visual, /whoqolOldPage49Uri/);
  assert.match(visual, /whoqolOldPage50Uri/);
});

test('WHOQOL-OLD is navigable but never collects answers or patient information', () => {
  assert.match(nav, /whoqolOldQuestions.map\(question/);
  assert.match(nav, /<WhoqolOldPreview scheme=\{scheme\} itemId=\{cursor.itemId\}/);
  assert.match(nav, /jumpTo\(previewProtocol, 'whoqol-old', question.id\)/);
  assert.match(visual, /sem coleta ou gravação de respostas/);
  assert.doesNotMatch(visual, /TouchableOpacity|TextInput|saveAssessmentAnswer|createPatient|supabase|fetch\(|calculateScore/);
});

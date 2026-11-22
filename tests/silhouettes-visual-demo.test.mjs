import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { DatabaseSync } from 'node:sqlite';

const image = readFileSync(new URL('../src/assessment/silhouettes-image.ts', import.meta.url), 'utf8');
const storage = readFileSync(new URL('../src/db/silhouettes-demo.ts', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/components/SilhouettesDemo.tsx', import.meta.url), 'utf8');
const preview = readFileSync(new URL('../src/components/AssessmentPreview.tsx', import.meta.url), 'utf8');

test('original scanned nine silhouettes are bundled for genuine offline display', () => {
  const match = image.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
  assert.ok(match, 'source visual must be embedded and not fetched from network');
  const bytes = Buffer.from(match[1], 'base64');
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
  assert.ok(bytes.length > 20_000, 'preserve source image instead of blank placeholder');
  assert.match(image, /silhuetas_1_a_9\.jpg/);
  assert.match(ui, /Image source=\{\{ uri: silhouettesImageUri \}\}/);
  assert.match(preview, /current\.id === 'silhuetas' \? <SilhouettesDemo scheme=\{scheme\}/);
});

test('silhouettes are only 1 through 9 and use a separate demo database', () => {
  assert.match(storage, /ari-sten-silhouettes-demo\.db/);
  assert.match(storage, /number < 1 \|\| number > 9/);
  assert.match(storage, /choice_kind IN \('atual','ideal'\)/);
  assert.doesNotMatch(storage, /patient_id|full_name|birth_date|supabase|fetch\(/);

  const match = storage.match(/await db\.execAsync\(`([\s\S]*?)`\);/);
  assert.ok(match, 'expected SQLite schema');
  const db = new DatabaseSync(':memory:');
  db.exec(match[1]);
  const insert = db.prepare('INSERT INTO silhouette_demo (choice_kind, silhouette_number) VALUES (?, ?)');
  insert.run('atual', 1);
  insert.run('ideal', 9);
  assert.equal(db.prepare("SELECT silhouette_number FROM silhouette_demo WHERE choice_kind = 'atual'").get().silhouette_number, 1);
  assert.equal(db.prepare("SELECT silhouette_number FROM silhouette_demo WHERE choice_kind = 'ideal'").get().silhouette_number, 9);
  assert.throws(() => insert.run('outro', 3), /CHECK constraint/);
  assert.throws(() => db.prepare("UPDATE silhouette_demo SET silhouette_number = 10 WHERE choice_kind = 'atual'").run(), /CHECK constraint/);
  db.close();
});

test('visual module clearly forbids real clinical data and no clinical score is computed', () => {
  assert.match(ui, /SEM DADOS REAIS/);
  assert.match(ui, /Corpo atual/);
  assert.match(ui, /Corpo ideal/);
  assert.match(ui, /Não utilize para avaliação de pacientes reais/);
  assert.doesNotMatch(ui, /saveAssessmentAnswer|TextInput|createPatient|fetch\(/);
});

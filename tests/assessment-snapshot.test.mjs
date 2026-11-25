import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { loadPatientAssessmentSnapshot } from '../src/db/assessment-snapshot.ts';

const schema = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
function migration(n) {
  const start = schema.indexOf('if (version < ' + n + ')');
  assert.ok(start >= 0);
  return schema.slice(start).match(/await db\.execAsync\(`([\s\S]*?)`\);/)[1];
}
function setup(db) {
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(migration(1));
  db.exec(migration(2));
  for (const id of ['p1', 'p2']) {
    db.prepare('INSERT INTO patients VALUES (?, ?, ?, ?, ?)').run(id, 'Paciente fictício ' + id, null, 't', 't');
    db.prepare('INSERT INTO assessments (id,patient_id,protocol_version,created_at,updated_at) VALUES (?,?,?,?,?)')
      .run('s' + id.slice(1), id, 'v1', 't', 't');
  }
}
const adapter = db => ({ getAllAsync: async (sql, ...args) => db.prepare(sql).all(...args) });
test('empty and wrong-patient sessions are distinct and IDs are bound', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    setup(db);
    const scoped = adapter(db);
    const empty = await loadPatientAssessmentSnapshot(scoped, 'p1', 's1');
    assert.equal(empty.session.patientId, 'p1');
    assert.equal(empty.session.cursor, null);
    assert.deepEqual(empty.answers, []);
    assert.equal(await loadPatientAssessmentSnapshot(scoped, 'p2', 's1'), null);
    assert.equal(await loadPatientAssessmentSnapshot(scoped, "p1' OR 1=1 --", 's1'), null);
    await assert.rejects(() => loadPatientAssessmentSnapshot(scoped, '', 's1'), /Identificadores/);
  } finally { db.close(); }
});
test('cursor and answers survive reopening a real local SQLite file without mixing patients', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ari-snapshot-'));
  const path = join(dir, 'fixture.db');
  let db = new DatabaseSync(path);
  try {
    setup(db);
    const write = db.prepare('INSERT INTO assessment_answers VALUES (?,?,?,?,?,?)');
    write.run('s1', 'moca', 'moca-q1', 'answered', JSON.stringify({ points: [{ x: 1.25, y: 4.75 }] }), 't1');
    write.run('s1', 'gds', 'gds-q01', 'skipped', null, 't2');
    write.run('s2', 'moca', 'moca-q1', 'answered', '"outro exemplo"', 't');
    db.prepare('UPDATE assessments SET current_module_id=?, current_item_id=? WHERE id=?').run('gds','gds-q01','s1');
    db.close();
    db = new DatabaseSync(path);
    const snapshot = await loadPatientAssessmentSnapshot(adapter(db), 'p1', 's1');
    assert.deepEqual(snapshot.session.cursor, { moduleId: 'gds', itemId: 'gds-q01' });
    assert.deepEqual(snapshot.answers.map(a => [a.itemId, a.status, a.value]), [
      ['gds-q01', 'skipped', null], ['moca-q1', 'answered', { points: [{ x: 1.25, y: 4.75 }] }],
    ]);
  } finally { db.close(); rmSync(dir, { recursive: true, force: true }); }
});

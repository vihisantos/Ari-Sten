import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const schemaSource = readFileSync(new URL('../src/db/patients.ts', import.meta.url), 'utf8');
const sessionSource = readFileSync(new URL('../src/db/assessment-sessions.ts', import.meta.url), 'utf8');

function getMigration(anchor) {
  const at = schemaSource.indexOf(anchor);
  assert.ok(at !== -1, anchor + ' missing');
  const suffix = schemaSource.slice(at);
  const match = suffix.match(/await db\.execAsync\(`([\s\S]*?)`\);/);
  assert.ok(match, 'SQL migration missing');
  return match[1];
}

function dbWithSchema() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(getMigration('if (version < 1)'));
  db.exec(getMigration('if (version < 2)'));
  return db;
}

test('version 2 creates assessments and indexed answers with FK integrity', () => {
  const db = dbWithSchema();
  try {
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 2);
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x => x.name);
    for (const name of ['patients', 'assessments', 'assessment_answers']) assert.ok(tables.includes(name));
    assert.throws(() => db.prepare(
      "INSERT INTO assessments (id,patient_id,protocol_version,created_at,updated_at) VALUES ('a','missing','1','t','t')",
    ).run(), /FOREIGN KEY constraint/);
    db.exec(getMigration('if (version < 2)'));
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 2);
  } finally { db.close(); }
});

test('prototype session resumes cursor and preserves answers across modules', () => {
  const db = dbWithSchema();
  try {
    db.prepare('INSERT INTO patients VALUES (?, ?, ?, ?, ?)').run('patient', 'Pessoa fictícia', null, 't', 't');
    db.prepare('INSERT INTO assessments (id,patient_id,protocol_version,created_at,updated_at) VALUES (?,?,?,?,?)')
      .run('session', 'patient', 'v1', 't', 't');
    const write = db.prepare(`INSERT INTO assessment_answers (assessment_id,module_id,item_id,status,value_json,updated_at)
      VALUES (?,?,?,?,?,?) ON CONFLICT(assessment_id,item_id)
      DO UPDATE SET module_id=excluded.module_id,status=excluded.status,value_json=excluded.value_json,updated_at=excluded.updated_at`);
    write.run('session', 'moca', 'moca-q1', 'answered', JSON.stringify('fictício'), 't');
    write.run('session', 'mna', 'mna-q1', 'skipped', null, 't');
    db.prepare('UPDATE assessments SET current_module_id=?,current_item_id=? WHERE id=?')
      .run('mna', 'mna-q1', 'session');
    const resumed = db.prepare('SELECT current_module_id,current_item_id FROM assessments WHERE id=?').get('session');
    assert.equal(resumed.current_module_id, 'mna');
    assert.equal(resumed.current_item_id, 'mna-q1');
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM assessment_answers WHERE assessment_id=?').get('session').total, 2);
    assert.equal(db.prepare("SELECT value_json FROM assessment_answers WHERE item_id='moca-q1'").get().value_json, '"fictício"');
    write.run('session', 'moca', 'moca-q1', 'answered', JSON.stringify('editada'), 't2');
    assert.equal(db.prepare("SELECT value_json FROM assessment_answers WHERE item_id='moca-q1'").get().value_json, '"editada"');
    assert.throws(() => write.run('session','mna','bad','not_applicable','{}','t'), /CHECK constraint/);
    db.prepare('DELETE FROM patients WHERE id=?').run('patient');
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM assessments').get().total, 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS total FROM assessment_answers').get().total, 0);
  } finally { db.close(); }
});

test('session persistence validates protocol and keeps clinical UI blocked', () => {
  for (const symbol of ['createAssessmentSession', 'loadAssessmentSession', 'listAssessmentSessions',
    'loadAssessmentAnswers', 'saveAssessmentCursor', 'saveAssessmentAnswer', 'clearAssessmentAnswer']) {
    assert.ok(sessionSource.includes('function ' + symbol), symbol);
  }
  assert.match(sessionSource, /withTransactionAsync/);
  assert.match(sessionSource, /resolveStatus\(item, status\)/);
  assert.match(sessionSource, /requireItem\(modules, cursor\)/);
  assert.doesNotMatch(sessionSource, /fetch\(|supabase|axios/i);
  const screen = readFileSync(new URL('../src/components/PatientsScreen.tsx', import.meta.url), 'utf8');
  assert.match(screen, /Cadastro temporariamente bloqueado/);
  assert.match(screen, /disabled style=\{styles\.disabledButton\}/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_TABLES, BACKUP_FORMAT_VERSION, serializeBackupCsv, parseBackupCsv,
  validateBackupManifest,
} from '../src/backup/csv-contract.ts';

test('all four SQLite tables have stable headers and reversible UTF-8 CSV', () => {
  assert.equal(BACKUP_FORMAT_VERSION, 1);
  assert.deepEqual(Object.keys(BACKUP_TABLES).sort(),
    ['patients', 'assessments', 'assessment_answers', 'professor_profile'].sort());
  const name = "Áurea, O'Neil\n\"=SUM(2+2)\"";
  const rows = [['abc', name, null, '', '2026-11-22T00:00:00.000Z']];
  const csv = serializeBackupCsv('patients', rows);
  assert.match(csv, /\r\n/);
  assert.ok(csv.includes('"\'Áurea, O\'Neil'), 'exported cells must start with a protective apostrophe');
  assert.deepEqual(parseBackupCsv('patients', csv), rows);
  for (const table of Object.keys(BACKUP_TABLES)) {
    const headerOnly = serializeBackupCsv(table, []);
    assert.deepEqual(parseBackupCsv(table, headerOnly), []);
  }
});

test('CSV injection prefixes and leading apostrophes survive round trip', () => {
  const payloads = ['=2+2', '+1', '-5', '@cmd', '\t=SUM(1,2)', '\r=SUM(1,2)', "'=SUM(1,2)", '', '0'];
  for (const value of payloads) {
    const csv = serializeBackupCsv('professor_profile', [['1', value, 'Área de teste', 't']]);
    assert.deepEqual(parseBackupCsv('professor_profile', csv)[0], ['1', value, 'Área de teste', 't']);
    assert.ok(csv.includes('"' + "'" + value.replace(/"/g, '""') + '"'));
  }
});

test('CSV import rejects malformed headers, truncation, giant cells and unprotected values', () => {
  const csv = serializeBackupCsv('patients', [['a','Paciente teste',null,'t','t']]);
  assert.throws(() => parseBackupCsv('patients', csv.replace('"id"', '"patientId"')), /Cabeçalho/);
  assert.throws(() => parseBackupCsv('patients', csv.slice(0, -3)), /CSV truncado/);
  assert.throws(() => parseBackupCsv('patients', csv.replace('"\'Paciente teste"', '"=SUM(1,1)"')), /desprotegida/);
  assert.throws(() => serializeBackupCsv('patients', [['a']]), /colunas/);
  assert.throws(() => serializeBackupCsv('patients', [['a','x'.repeat(1_000_001),null,'t','t']]), /limite/);
});

test('backup manifest validates version, inventory and attachment paths', () => {
  const base = { kind:'ari-sten-encrypted-backup', formatVersion:1, schemaVersion:3,
    createdAt:'2026-11-22T00:00:00Z',
    tables: { patients:0, assessments:0, assessment_answers:0, professor_profile:0 },
    attachments: [{ path:'attachments/images/example.png', bytes:42 }] };
  assert.deepEqual(validateBackupManifest(base), base);
  assert.throws(() => validateBackupManifest({...base, formatVersion:99}), /incompatível/);
  assert.throws(() => validateBackupManifest({...base, schemaVersion:99}), /incompatível/);
  assert.throws(() => validateBackupManifest({...base, tables:{patients:0}}), /Contagem/);
  assert.throws(() => validateBackupManifest({...base, attachments:[{path:'../secrets.csv',bytes:4}]}), /anexo/);
  assert.throws(() => validateBackupManifest({...base, attachments:[
    {path:'attachments/a.png',bytes:2}, {path:'attachments/a.png',bytes:1}]}), /anexo/);
});

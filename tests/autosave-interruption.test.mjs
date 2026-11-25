import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
import { DatabaseSync } from 'node:sqlite';
import { createAutosaveQueue } from '../src/assessment/autosave-queue.ts';
import { createAuthenticatedDatabase } from '../src/security/authenticated-database.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const schema = read('src/db/patients.ts');
const repository = read('src/db/assessment-sessions.ts');
function migration(version) {
  const at = schema.indexOf('if (version < ' + version + ')');
  assert.notEqual(at, -1);
  const match = schema.slice(at).match(/await db\.execAsync\(`([\s\S]*?)`\);/);
  assert.ok(match);
  return match[1];
}
const answerSql = repository.match(/await db\.runAsync\(\s*`(INSERT INTO assessment_answers[\s\S]*?)`,/)[1];
const cursorSql = repository.match(/'(UPDATE assessments SET current_module_id = \?, current_item_id = \?, updated_at = \? WHERE id = \?)'/)[1];

function seed(path) {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON;');
  db.exec(migration(1));
  db.exec(migration(2));
  db.prepare('INSERT INTO patients VALUES (?,?,?,?,?)').run('p', 'Pessoa fictícia', null, 't', 't');
  db.prepare('INSERT INTO assessments (id,patient_id,protocol_version,created_at,updated_at) VALUES (?,?,?,?,?)').run('a', 'p', 'socio-qa-v1', 't', 't');
  db.exec('BEGIN');
  db.prepare(answerSql).run('a','sociodemografico','socio-q01','answered',JSON.stringify(['confirmada']),'t');
  db.prepare(cursorSql).run('sociodemografico','socio-q01','t','a');
  db.exec('COMMIT');
  db.close();
}
function readState(path) {
  const db = new DatabaseSync(path);
  try {
    const cursor = db.prepare("SELECT current_item_id FROM assessments WHERE id='a'").get().current_item_id;
    const rows = db.prepare("SELECT item_id,value_json FROM assessment_answers WHERE assessment_id='a' ORDER BY item_id").all();
    assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
    return { cursor, rows: rows.map(row => [row.item_id, JSON.parse(row.value_json)]) };
  } finally { db.close(); }
}

for (const committed of [false, true]) {
  test('process killed ' + (committed ? 'after commit retains the entire new transaction' : 'before commit recovers the previous answer and cursor'), () => {
    const dir = mkdtempSync(join(tmpdir(), 'ari-recovery-'));
    try {
      const path = join(dir, 'qa.sqlite');
      seed(path);
      const worker = `
        import { DatabaseSync } from 'node:sqlite';
        import process from 'node:process';
        const { path, answerSql, cursorSql, committed } = JSON.parse(process.argv[1]);
        const db = new DatabaseSync(path);
        db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON; BEGIN IMMEDIATE;');
        db.prepare(answerSql).run('a','sociodemografico','socio-q02','answered',JSON.stringify(['nova']),'t2');
        db.prepare(cursorSql).run('sociodemografico','socio-q02','t2','a');
        if (committed) db.exec('COMMIT');
        process.stdout.write('transaction-reached', () => process.kill(process.pid, 'SIGKILL'));
      `;
      const child = spawnSync(process.execPath, ['--input-type=module', '-e', worker, JSON.stringify({path,answerSql,cursorSql,committed})], { encoding: 'utf8', timeout: 10000 });
      assert.ifError(child.error);
      assert.match(child.stdout, /transaction-reached/);
      assert.equal(child.signal, 'SIGKILL');
      assert.deepEqual(readState(path), committed
        ? { cursor: 'socio-q02', rows: [['socio-q01',['confirmada']],['socio-q02',['nova']]] }
        : { cursor: 'socio-q01', rows: [['socio-q01',['confirmada']]] });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
}

test('queued edit bound to old connection cannot write after lock and reauthentication', async () => {
  let sequence = 0;
  const writes = [];
  const db = createAuthenticatedDatabase({
    open: async () => ({ id: ++sequence }),
    migrate: async () => {},
    close: async () => {},
  });
  await db.activate(() => true);
  const old = await db.get();
  const queue = createAutosaveQueue();
  let release;
  const first = queue.enqueue('confirmada', async value => {
    assert.equal(await db.get(), old);
    writes.push(value);
    await new Promise(resolve => { release = resolve; });
  });
  const second = queue.enqueue('pendente', async value => {
    const current = await db.get();
    if (current !== old) throw new Error('Sessão revogada.');
    writes.push(value);
  });
  const rejected = assert.rejects(second, /Sessão revogada/);
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(typeof release, 'function');
  db.revoke();
  await db.activate(() => true);
  assert.notEqual(await db.get(), old);
  release();
  await first;
  await rejected;
  assert.deepEqual(writes, ['confirmada']);
  assert.equal(queue.isPending(), false);
});

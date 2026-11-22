import { requireClinicalStorageReady } from '../security/clinical-storage-gate';
import type * as SQLite from 'expo-sqlite';
import {
  jumpTo, resolveStatus, type AnswerStatus, type AssessmentCursor,
  type AssessmentModule,
} from '../assessment/navigation';

/**
 * Prototype persistence API. Database is not encrypted; no real clinical data
 * until access control, encrypted storage and protected backups (#19).
 * UI must not expose this writable API to clinical users yet.
 */
export interface AssessmentSession {
  id: string;
  patientId: string;
  protocolVersion: string;
  cursor: AssessmentCursor | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredAnswer {
  assessmentId: string;
  moduleId: string;
  itemId: string;
  status: Exclude<AnswerStatus, 'pending'>;
  value: unknown | null;
  updatedAt: string;
}

interface SessionRow {
  id: string;
  patient_id: string;
  protocol_version: string;
  current_module_id: string | null;
  current_item_id: string | null;
  created_at: string;
  updated_at: string;
}

interface AnswerRow {
  assessment_id: string;
  module_id: string;
  item_id: string;
  status: Exclude<AnswerStatus, 'pending'>;
  value_json: string | null;
  updated_at: string;
}

function mapSession(row: SessionRow): AssessmentSession {
  return {
    id: row.id,
    patientId: row.patient_id,
    protocolVersion: row.protocol_version,
    cursor: row.current_module_id && row.current_item_id
      ? { moduleId: row.current_module_id, itemId: row.current_item_id } : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAnswer(row: AnswerRow): StoredAnswer {
  return {
    assessmentId: row.assessment_id, moduleId: row.module_id, itemId: row.item_id,
    status: row.status, value: row.value_json === null ? null : JSON.parse(row.value_json),
    updatedAt: row.updated_at,
  };
}

function requireItem(
  modules: readonly AssessmentModule[], cursor: AssessmentCursor,
) {
  jumpTo(modules, cursor.moduleId, cursor.itemId);
  const item = modules.find(module => module.id === cursor.moduleId)?.items
    .find(entry => entry.id === cursor.itemId);
  if (!item) throw new Error('Item não encontrado no protocolo.');
  return item;
}

export async function createAssessmentSession(
  db: SQLite.SQLiteDatabase, patientId: string, protocolVersion: string,
): Promise<AssessmentSession> {
  requireClinicalStorageReady();
  if (!patientId.trim() || !protocolVersion.trim()) throw new Error('Paciente e versão obrigatórios.');
  const idRow = await db.getFirstAsync<{ id: string }>('SELECT lower(hex(randomblob(16))) AS id');
  if (!idRow?.id) throw new Error('Falha ao gerar ID local.');
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO assessments (id, patient_id, protocol_version, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    idRow.id, patientId, protocolVersion, now, now,
  );
  const session = await loadAssessmentSession(db, idRow.id);
  if (!session) throw new Error('Sessão não encontrada após salvar.');
  return session;
}

export async function loadAssessmentSession(
  db: SQLite.SQLiteDatabase, assessmentId: string,
): Promise<AssessmentSession | null> {
  const row = await db.getFirstAsync<SessionRow>(
    'SELECT * FROM assessments WHERE id = ?', assessmentId,
  );
  return row ? mapSession(row) : null;
}

export async function listAssessmentSessions(
  db: SQLite.SQLiteDatabase, patientId: string,
): Promise<AssessmentSession[]> {
  const rows = await db.getAllAsync<SessionRow>(
    'SELECT * FROM assessments WHERE patient_id = ? ORDER BY updated_at DESC, id',
    patientId,
  );
  return rows.map(mapSession);
}

export async function loadAssessmentAnswers(
  db: SQLite.SQLiteDatabase, assessmentId: string,
): Promise<StoredAnswer[]> {
  const rows = await db.getAllAsync<AnswerRow>(
    'SELECT * FROM assessment_answers WHERE assessment_id = ? ORDER BY module_id, item_id',
    assessmentId,
  );
  return rows.map(mapAnswer);
}

/** Persist cursor without mutating answers; caller supplies the validated protocol. */
export async function saveAssessmentCursor(
  db: SQLite.SQLiteDatabase, assessmentId: string, cursor: AssessmentCursor,
  modules: readonly AssessmentModule[],
): Promise<void> {
  requireClinicalStorageReady();
  requireItem(modules, cursor);
  const result = await db.runAsync(
    'UPDATE assessments SET current_module_id = ?, current_item_id = ?, updated_at = ? WHERE id = ?',
    cursor.moduleId, cursor.itemId, new Date().toISOString(), assessmentId,
  );
  if (result.changes !== 1) throw new Error('Sessão de avaliação não encontrada.');
}

/**
 * Atomically save an answer and the last visited position. No invented
 * questionnaire fields or scores. Explicit skip/NA clears any previous value.
 */
export async function saveAssessmentAnswer(
  db: SQLite.SQLiteDatabase, assessmentId: string, cursor: AssessmentCursor,
  modules: readonly AssessmentModule[], status: Exclude<AnswerStatus, 'pending'>,
  value: unknown = null,
): Promise<void> {
  requireClinicalStorageReady();
  const item = requireItem(modules, cursor);
  if (item.kind === 'instruction') throw new Error('Instruções não aceitam respostas.');
  resolveStatus(item, status);
  if (status === 'answered' && (value === null || value === undefined)) {
    throw new Error('Resposta exige valor.');
  }
  const valueJson = status === 'answered' ? JSON.stringify(value) : null;
  if (status === 'answered' && valueJson === undefined) throw new Error('Valor não serializável.');
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    const session = await loadAssessmentSession(db, assessmentId);
    if (!session) throw new Error('Sessão de avaliação não encontrada.');
    await db.runAsync(
      `INSERT INTO assessment_answers
       (assessment_id, module_id, item_id, status, value_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(assessment_id, item_id) DO UPDATE SET
         module_id = excluded.module_id, status = excluded.status,
         value_json = excluded.value_json, updated_at = excluded.updated_at`,
      assessmentId, cursor.moduleId, cursor.itemId, status, valueJson, now,
    );
    await db.runAsync(
      'UPDATE assessments SET current_module_id = ?, current_item_id = ?, updated_at = ? WHERE id = ?',
      cursor.moduleId, cursor.itemId, now, assessmentId,
    );
  });
}

/** Revert a previous answer to pending without losing the session cursor. */
export async function clearAssessmentAnswer(
  db: SQLite.SQLiteDatabase, assessmentId: string, cursor: AssessmentCursor,
  modules: readonly AssessmentModule[],
): Promise<void> {
  requireClinicalStorageReady();
  requireItem(modules, cursor);
  await db.withTransactionAsync(async () => {
    const session = await loadAssessmentSession(db, assessmentId);
    if (!session) throw new Error('Sessão de avaliação não encontrada.');
    await db.runAsync(
      'DELETE FROM assessment_answers WHERE assessment_id = ? AND item_id = ?',
      assessmentId, cursor.itemId,
    );
    await db.runAsync(
      'UPDATE assessments SET current_module_id = ?, current_item_id = ?, updated_at = ? WHERE id = ?',
      cursor.moduleId, cursor.itemId, new Date().toISOString(), assessmentId,
    );
  });
}

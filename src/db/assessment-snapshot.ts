import type * as SQLite from 'expo-sqlite';
import type { AssessmentSession, StoredAnswer } from './assessment-sessions';

export interface AssessmentSnapshot {
  session: AssessmentSession;
  answers: StoredAnswer[];
}

interface SnapshotRow {
  assessment_id: string;
  patient_id: string;
  protocol_version: string;
  current_module_id: string | null;
  current_item_id: string | null;
  session_created_at: string;
  session_updated_at: string;
  answer_module_id: string | null;
  answer_item_id: string | null;
  answer_status: StoredAnswer['status'] | null;
  value_json: string | null;
  answer_updated_at: string | null;
}

/**
 * One statement reads cursor and answers from a consistent SQLite snapshot.
 * Both patient and assessment IDs must match. Intended for future authenticated
 * callers; this scoping is not authentication or permission to use real data.
 */
export async function loadPatientAssessmentSnapshot(
  db: SQLite.SQLiteDatabase, patientId: string, assessmentId: string,
): Promise<AssessmentSnapshot | null> {
  if (!patientId.trim() || !assessmentId.trim()) throw new Error('Identificadores obrigatórios.');
  const rows = await db.getAllAsync<SnapshotRow>(
    `SELECT s.id AS assessment_id, s.patient_id, s.protocol_version,
      s.current_module_id, s.current_item_id, s.created_at AS session_created_at,
      s.updated_at AS session_updated_at, a.module_id AS answer_module_id,
      a.item_id AS answer_item_id, a.status AS answer_status, a.value_json,
      a.updated_at AS answer_updated_at
      FROM assessments s
      LEFT JOIN assessment_answers a ON a.assessment_id = s.id
      WHERE s.patient_id = ? AND s.id = ?
      ORDER BY a.module_id, a.item_id`,
    patientId, assessmentId,
  );
  const first = rows[0];
  if (!first) return null;
  const session: AssessmentSession = {
    id: first.assessment_id,
    patientId: first.patient_id,
    protocolVersion: first.protocol_version,
    cursor: first.current_module_id !== null && first.current_item_id !== null
      ? { moduleId: first.current_module_id, itemId: first.current_item_id } : null,
    createdAt: first.session_created_at,
    updatedAt: first.session_updated_at,
  };
  const answers: StoredAnswer[] = [];
  for (const row of rows) {
    if (row.answer_item_id === null) continue;
    if (row.answer_module_id === null || row.answer_status === null || row.answer_updated_at === null) {
      throw new Error('Resposta local inconsistente.');
    }
    let value: unknown = null;
    try {
      value = row.value_json === null ? null : JSON.parse(row.value_json);
    } catch {
      throw new Error('Resposta local inválida.');
    }
    answers.push({
      assessmentId: session.id, moduleId: row.answer_module_id, itemId: row.answer_item_id,
      status: row.answer_status, value, updatedAt: row.answer_updated_at,
    });
  }
  return { session, answers };
}

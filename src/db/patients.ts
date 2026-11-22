import { requireClinicalStorageReady } from '../security/clinical-storage-gate';
import * as SQLite from 'expo-sqlite';

/**
 * Local database foundation. SQLite is NOT encrypted yet. Do not put real
 * patient data into this app until access control, encryption and backup
 * restoration are implemented and tested.
 */
const DATABASE_NAME = 'ari-sten.db';
const SCHEMA_VERSION = 3;

export interface Patient {
  id: string;
  fullName: string;
  birthDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PatientInput {
  fullName: string;
  birthDate?: string | null;
}

interface PatientRow {
  id: string;
  full_name: string;
  birth_date: string | null;
  created_at: string;
  updated_at: string;
}

function mapPatient(row: PatientRow): Patient {
  return {
    id: row.id,
    fullName: row.full_name,
    birthDate: row.birth_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeInput(input: PatientInput): { fullName: string; birthDate: string | null } {
  const fullName = input.fullName.trim();
  if (fullName.length < 2 || fullName.length > 160) {
    throw new Error('O nome deve ter entre 2 e 160 caracteres.');
  }
  const birthDate = input.birthDate?.trim() || null;
  if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    throw new Error('A data deve estar no formato AAAA-MM-DD.');
  }
  if (birthDate) {
    const date = new Date(birthDate + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== birthDate) {
      throw new Error('A data de nascimento é inválida.');
    }
  }
  return { fullName, birthDate };
}

export async function migrateDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = versionRow?.user_version ?? 0;
  if (version > SCHEMA_VERSION) {
    throw new Error('O banco de dados foi criado por uma versão mais nova do aplicativo.');
  }
  if (version === SCHEMA_VERSION) return;
  await db.withTransactionAsync(async () => {
    if (version < 1) {
      // No user input is ever interpolated into schema SQL.
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS patients (
          id TEXT PRIMARY KEY NOT NULL,
          full_name TEXT NOT NULL CHECK(length(trim(full_name)) BETWEEN 2 AND 160),
          birth_date TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(full_name COLLATE NOCASE);
        PRAGMA user_version = 1;
      `);
    }
    if (version < 2) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS assessments (
          id TEXT PRIMARY KEY NOT NULL,
          patient_id TEXT NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
          protocol_version TEXT NOT NULL,
          current_module_id TEXT,
          current_item_id TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          CHECK ((current_module_id IS NULL) = (current_item_id IS NULL))
        );
        CREATE INDEX IF NOT EXISTS idx_assessments_patient
          ON assessments(patient_id, updated_at DESC);
        CREATE TABLE IF NOT EXISTS assessment_answers (
          assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
          module_id TEXT NOT NULL,
          item_id TEXT NOT NULL,
          status TEXT NOT NULL CHECK(status IN ('answered', 'skipped', 'not_applicable')),
          value_json TEXT,
          updated_at TEXT NOT NULL,
          PRIMARY KEY (assessment_id, item_id),
          CHECK (status != 'answered' OR value_json IS NOT NULL),
          CHECK (status = 'answered' OR value_json IS NULL)
        );
        PRAGMA user_version = 2;
      `);
    }
    if (version < 3) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS professor_profile (
          id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
          display_name TEXT NOT NULL DEFAULT '',
          specialty TEXT NOT NULL DEFAULT '',
          updated_at TEXT NOT NULL
        );
        PRAGMA user_version = 3;
      `);
    }
  });
}

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

/** One initialized handle per process; reset after a failed initialization. */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      try {
        await migrateDatabase(db);
        return db;
      } catch (error) {
        await db.closeAsync();
        throw error;
      }
    })().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

export async function listPatients(db: SQLite.SQLiteDatabase): Promise<Patient[]> {
  const rows = await db.getAllAsync<PatientRow>(
    'SELECT id, full_name, birth_date, created_at, updated_at FROM patients ORDER BY full_name COLLATE NOCASE, id',
  );
  return rows.map(mapPatient);
}

export async function findPatient(db: SQLite.SQLiteDatabase, id: string): Promise<Patient | null> {
  const row = await db.getFirstAsync<PatientRow>(
    'SELECT id, full_name, birth_date, created_at, updated_at FROM patients WHERE id = ?',
    id,
  );
  return row ? mapPatient(row) : null;
}

export async function createPatient(db: SQLite.SQLiteDatabase, input: PatientInput): Promise<Patient> {
  requireClinicalStorageReady();
  const normalized = normalizeInput(input);
  // Generate a stable random identifier using SQLite, without a network service.
  const idRow = await db.getFirstAsync<{ id: string }>(
    "SELECT lower(hex(randomblob(16))) AS id",
  );
  if (!idRow?.id) throw new Error('Não foi possível gerar o identificador local.');
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO patients (id, full_name, birth_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
    idRow.id, normalized.fullName, normalized.birthDate, now, now,
  );
  const patient = await findPatient(db, idRow.id);
  if (!patient) throw new Error('O cadastro não foi encontrado após salvar.');
  return patient;
}

export async function updatePatient(
  db: SQLite.SQLiteDatabase, id: string, input: PatientInput,
): Promise<Patient | null> {
  requireClinicalStorageReady();
  const normalized = normalizeInput(input);
  const result = await db.runAsync(
    'UPDATE patients SET full_name = ?, birth_date = ?, updated_at = ? WHERE id = ?',
    normalized.fullName, normalized.birthDate, new Date().toISOString(), id,
  );
  if (result.changes === 0) return null;
  return findPatient(db, id);
}

export async function deletePatient(db: SQLite.SQLiteDatabase, id: string): Promise<boolean> {
  requireClinicalStorageReady();
  const result = await db.runAsync('DELETE FROM patients WHERE id = ?', id);
  return result.changes > 0;
}

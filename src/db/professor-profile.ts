import type * as SQLite from 'expo-sqlite';

export interface ProfessorProfile {
  displayName: string;
  specialty: string;
  updatedAt: string | null;
}

interface ProfileRow {
  display_name: string;
  specialty: string;
  updated_at: string;
}

function clean(value: string, max: number, label: string): string {
  const result = value.trim().replace(/\s+/g, ' ');
  if (result.length > max) throw new Error(label + ' deve ter até ' + max + ' caracteres.');
  if ([...result].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) throw new Error(label + ' contém caracteres inválidos.');
  return result;
}

export function validateProfessorProfile(input: Pick<ProfessorProfile, 'displayName' | 'specialty'>) {
  return {
    displayName: clean(input.displayName, 90, 'Nome de exibição'),
    specialty: clean(input.specialty, 90, 'Área profissional'),
  };
}

/** Local singleton profile. Contains no credentials, registration numbers or clinical records. */
export async function loadProfessorProfile(db: SQLite.SQLiteDatabase): Promise<ProfessorProfile> {
  const row = await db.getFirstAsync<ProfileRow>(
    'SELECT display_name, specialty, updated_at FROM professor_profile WHERE id = 1',
  );
  return row
    ? { displayName: row.display_name, specialty: row.specialty, updatedAt: row.updated_at }
    : { displayName: '', specialty: '', updatedAt: null };
}

export async function saveProfessorProfile(
  db: SQLite.SQLiteDatabase, input: Pick<ProfessorProfile, 'displayName' | 'specialty'>,
): Promise<ProfessorProfile> {
  const normalized = validateProfessorProfile(input);
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO professor_profile (id, display_name, specialty, updated_at)
     VALUES (1, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       display_name = excluded.display_name,
       specialty = excluded.specialty,
       updated_at = excluded.updated_at`,
    normalized.displayName, normalized.specialty, now,
  );
  return { ...normalized, updatedAt: now };
}

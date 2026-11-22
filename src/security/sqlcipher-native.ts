import type * as SQLite from 'expo-sqlite';

/**
 * SQLCipher capability probe for a future native-only encrypted DB opener.
 * PRAGMA key can silently succeed on plain SQLite: it is NOT proof of encryption.
 *
 * Do not call migrations or open patient data until the full key-management
 * workflow is implemented. This probe alone does not unlock clinical storage.
 */
export async function requireNativeSqlCipher(db: SQLite.SQLiteDatabase): Promise<string> {
  const row = await db.getFirstAsync<{ cipher_version?: string | null }>('PRAGMA cipher_version');
  const version = row?.cipher_version?.trim();
  if (!version) {
    throw new Error('SQLCipher indisponível nesta compilação. Utilize um APK nativo validado.');
  }
  return version;
}

/**
 * Check that a SQLCipher-keyed connection can actually read an encrypted
 * database. Run only AFTER PRAGMA key on the same connection, before
 * migrations, queries, or any clinical operations. Do not log keys or data.
 */
export async function verifyKeyedConnection(db: SQLite.SQLiteDatabase): Promise<void> {
  await requireNativeSqlCipher(db);
  const row = await db.getFirstAsync<{ count: number }>('SELECT count(*) AS count FROM sqlite_master');
  if (!row || !Number.isSafeInteger(row.count)) {
    throw new Error('Acesso seguro ao banco indisponível.');
  }
}

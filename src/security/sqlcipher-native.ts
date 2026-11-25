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

/**
 * Initialize a freshly opened native connection BEFORE any schema query or migration.
 * The caller must supply a randomly generated 256-bit secret from the future
 * device key provider. Hex is the encoded passphrase, not a user-entered PIN.
 * No plaintext fallback: callers must discard/close the handle on any failure.
 */
export async function initializeKeyedConnection(
  db: SQLite.SQLiteDatabase, secretHex: string,
): Promise<void> {
  if (!/^[0-9a-f]{64}$/i.test(secretHex)) {
    throw new Error('Chave local inválida.');
  }
  try {
    await requireNativeSqlCipher(db);
    // Strict hex validation above prevents quoting or SQL injection. SQLCipher
    // derives the database key from this high-entropy passphrase.
    await db.execAsync(`PRAGMA key = '${secretHex}';`);
    await verifyKeyedConnection(db);
  } catch {
    // Native errors may include the SQL statement. Never propagate a key in an error.
    throw new Error('Não foi possível inicializar o banco criptografado.');
  }
}

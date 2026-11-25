/**
 * Coordinates key resolution, native opening and verification. No unkeyed
 * fallback; migrations are the caller's responsibility after success.
 */
export interface EncryptedStorageDependencies<T> {
  getKey(): Promise<string>;
  open(): Promise<T>;
  initialize(db: T, secret: string): Promise<void>;
  close(db: T): Promise<void>;
}

export function createEncryptedStorage<T>(deps: EncryptedStorageDependencies<T>) {
  let pending: Promise<T> | null = null;

  async function open(): Promise<T> {
    let db: T | undefined;
    try {
      // Resolve before opening: SQLite may create the file on open.
      const secret = await deps.getKey();
      if (!/^[0-9a-f]{64}$/.test(secret)) throw new Error('Invalid key');
      db = await deps.open();
      await deps.initialize(db, secret);
      return db;
    } catch {
      if (db !== undefined) {
        try { await deps.close(db); } catch { /* No native diagnostic or key disclosure. */ }
      }
      throw new Error('Não foi possível abrir o armazenamento seguro.');
    }
  }

  return {
    open(): Promise<T> {
      if (!pending) pending = open().finally(() => { pending = null; });
      return pending;
    },
  };
}

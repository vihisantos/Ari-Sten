/**
 * Clinical writes are denied in all builds until Issue #19 is independently
 * completed (database-at-rest encryption, app unlock, encrypted backup and
 * tested restoration on a new device). This is deliberately not an env flag.
 *
 * The SQLite repository and migrations remain available to automated tests
 * with synthetic data. Never use that test-only mechanism on patient devices.
 */
export const CLINICAL_STORAGE_READY = false as boolean;

export function requireClinicalStorageReady(): void {
  if (!CLINICAL_STORAGE_READY) {
    throw new Error(
      'Cadastro e alterações clínicas indisponíveis: proteção dos prontuários ainda em desenvolvimento.',
    );
  }
}

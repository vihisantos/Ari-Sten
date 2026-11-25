/** Key lifecycle policy only. Native secure storage and CSPRNG adapters must
 * be supplied by the caller; this module must not be used with real data yet. */
export type DatabasePresence = 'absent' | 'present' | 'unknown';
export interface DeviceKeyDependencies {
  readSecret(): Promise<string | null>;
  writeSecret(secret: string): Promise<void>;
  databasePresence(): Promise<DatabasePresence>;
  randomBytes(length: number): Promise<Uint8Array>;
}

const valid = (secret: string) => /^[0-9a-f]{64}$/.test(secret);

/** Use a single instance per database identity, in one app process.
 * Never replace a missing key for an existing or uncertain database. */
export function createDeviceKeyProvider(deps: DeviceKeyDependencies) {
  let pending: Promise<string> | null = null;

  async function resolve(): Promise<string> {
    const existing = await deps.readSecret();
    if (existing !== null) {
      if (!valid(existing)) throw new Error('Chave local inválida.');
      return existing;
    }
    if (await deps.databasePresence() !== 'absent') {
      throw new Error('Recuperação da chave local necessária.');
    }
    const bytes = await deps.randomBytes(32);
    if (!(bytes instanceof Uint8Array) || bytes.length !== 32) {
      throw new Error('Gerador de chave indisponível.');
    }
    const secret = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    bytes.fill(0);
    // Recheck immediately before writing; process-level single flight is
    // not a cross-process lock. Native integration must enforce exclusive access.
    if (await deps.databasePresence() !== 'absent' || await deps.readSecret() !== null) {
      throw new Error('Estado da chave local alterado.');
    }
    await deps.writeSecret(secret);
    if (await deps.readSecret() !== secret) {
      throw new Error('Não foi possível confirmar a chave local.');
    }
    return secret;
  }

  return {
    getOrCreate(): Promise<string> {
      if (!pending) {
        pending = resolve().catch(() => {
          // Provider exceptions might contain sensitive native details.
          throw new Error('Acesso à chave local indisponível. Verifique a recuperação segura.');
        }).finally(() => { pending = null; });
      }
      return pending;
    },
  };
}

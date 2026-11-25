/** Local session policy; native authentication and AppState integration are
 * mandatory before clinical use. This does not store or validate a PIN. */
export interface LocalSessionDependencies {
  authenticate(): Promise<boolean>;
  now(): number;
  idleTimeoutMs: number;
}

export function createLocalSession(deps: LocalSessionDependencies) {
  if (!Number.isSafeInteger(deps.idleTimeoutMs) || deps.idleTimeoutMs <= 0) {
    throw new Error('Tempo de sessão inválido.');
  }
  let generation = 0;
  let lastActivity: number | null = null;
  let pending: Promise<boolean> | null = null;

  function lock(): void {
    generation++;
    lastActivity = null;
    pending = null;
  }

  function isUnlocked(): boolean {
    if (lastActivity === null) return false;
    const now = deps.now();
    if (!Number.isFinite(now) || now < lastActivity || now - lastActivity >= deps.idleTimeoutMs) {
      lock();
      return false;
    }
    return true;
  }

  function unlock(): Promise<boolean> {
    if (isUnlocked()) return Promise.resolve(true);
    if (pending) return pending;
    const ticket = generation;
    const attempt = Promise.resolve().then(async () => {
      if (ticket !== generation) return false;
      try {
        const accepted = await deps.authenticate();
        if (!accepted || ticket !== generation) return false;
        const now = deps.now();
        if (!Number.isFinite(now)) return false;
        lastActivity = now;
        return true;
      } catch {
        return false;
      }
    }).finally(() => {
      if (pending === attempt) pending = null;
    });
    pending = attempt;
    return attempt;
  }

  function recordActivity(): boolean {
    if (!isUnlocked()) return false;
    const now = deps.now();
    if (!Number.isFinite(now) || lastActivity === null || now < lastActivity || now - lastActivity >= deps.idleTimeoutMs) {
      lock();
      return false;
    }
    lastActivity = now;
    return true;
  }

  return { unlock, lock, isUnlocked, recordActivity, onBackground: lock };
}

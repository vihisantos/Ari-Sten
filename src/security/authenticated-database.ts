interface DatabaseDependencies<T> {
  open(): Promise<T>;
  migrate(db: T): Promise<void>;
  close(db: T): Promise<void>;
}
const unavailable = () => new Error('Armazenamento seguro bloqueado ou indisponível.');

/** One handle per authenticated session. Revocation synchronously detaches the
 * handle and serializes closing against new opens. Never reuse a failed close.
 * The native handle must not be cached by screens across sessions. */
export function createAuthenticatedDatabase<T>(deps: DatabaseDependencies<T>) {
  let generation = 0;
  let allowed: (() => boolean) | null = null;
  let handle: T | undefined;
  let tail: Promise<void> = Promise.resolve();
  let closeFailed = false;

  function enqueue<R>(action: () => Promise<R>): Promise<R> {
    const task = tail.then(action);
    tail = task.then(() => undefined, () => undefined);
    return task;
  }
  async function close(db: T): Promise<void> {
    try { await deps.close(db); }
    catch { closeFailed = true; throw unavailable(); }
  }
  function revoke(): void {
    generation++;
    allowed = null;
    const old = handle;
    handle = undefined;
    if (old !== undefined) void enqueue(() => close(old)).catch(() => undefined);
  }
  function valid(ticket: number): boolean {
    return !closeFailed && ticket === generation && allowed?.() === true;
  }
  function activate(check: () => boolean): Promise<void> {
    revoke();
    allowed = check;
    const ticket = generation;
    return enqueue(async () => {
      let db: T | undefined;
      try {
        if (!valid(ticket)) throw unavailable();
        db = await deps.open();
        if (!valid(ticket)) throw unavailable();
        await deps.migrate(db);
        if (!valid(ticket)) throw unavailable();
        handle = db;
      } catch {
        if (db !== undefined) await close(db);
        if (ticket === generation) revoke();
        throw unavailable();
      }
    });
  }
  async function get(): Promise<T> {
    if (!valid(generation) || handle === undefined) {
      if (allowed !== null && !valid(generation)) revoke();
      throw unavailable();
    }
    return handle;
  }
  return { activate, revoke, get };
}

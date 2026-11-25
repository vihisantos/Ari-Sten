/** Android's credential Activity can temporarily background React Native.
 * A pending native challenge is not an unlocked session. Never grant access
 * from AppState alone: only a fresh native success followed by foreground.
 * JS cannot identify which Activity caused a background event.
 */
interface ForegroundAuthenticationDependencies {
  authenticate(): Promise<boolean>;
  isActive(): boolean;
  isCurrent(): boolean;
  now(): number;
  wait(ms: number): Promise<void>;
}

const MAX_CHALLENGE_MS = 120_000;
const RETURN_TIMEOUT_MS = 2_000;
const POLL_MS = 100;

export async function authenticateInForeground(deps: ForegroundAuthenticationDependencies): Promise<boolean> {
  try {
    const started = deps.now();
    if (!Number.isFinite(started) || !deps.isCurrent() || !deps.isActive()) return false;
    if (await deps.authenticate() !== true || !deps.isCurrent()) return false;
    const completed = deps.now();
    if (!Number.isFinite(completed) || completed < started || completed - started >= MAX_CHALLENGE_MS) return false;
    // Native success can arrive just before the foreground event. Wait only
    // briefly; no stale authorization after a suspended JS timer or clock change.
    for (let i = 0; i <= RETURN_TIMEOUT_MS / POLL_MS; i++) {
      const now = deps.now();
      if (!deps.isCurrent() || !Number.isFinite(now) || now < completed ||
          now - completed >= RETURN_TIMEOUT_MS || now - started >= MAX_CHALLENGE_MS) return false;
      if (deps.isActive()) return true;
      if (i < RETURN_TIMEOUT_MS / POLL_MS) await deps.wait(POLL_MS);
    }
    return false;
  } catch {
    return false;
  }
}

export function revokeOnBackground(session: { isUnlocked(): boolean; onBackground(): void }, nativeChallengePending: boolean): void {
  // Existing sessions are always revoked, including in-flight UI updates.
  // While a locked user is answering the native prompt, there is nothing to
  // expose; the native result and foreground checks still gate authorization.
  if (!nativeChallengePending || session.isUnlocked()) session.onBackground();
}

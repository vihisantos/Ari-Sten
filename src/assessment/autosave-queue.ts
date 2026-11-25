/** FIFO writes: a failed write must not prevent the next snapshot from saving. */
export function createAutosaveQueue<T>() {
  let tail: Promise<void> = Promise.resolve();
  let pending = 0;
  function enqueue(value: T, write: (value: T) => Promise<void>): Promise<void> {
    pending++;
    const task = tail.then(() => write(value)).finally(() => { pending--; });
    tail = task.catch(() => undefined);
    return task;
  }
  return { enqueue, isPending: () => pending > 0 };
}

// Synchronous navigation guard; no response content stored here.
const blockers = new Set<object>();
export function setAssessmentNavigationBlocked(owner: object, blocked: boolean): void {
  if (blocked) blockers.add(owner);
  else blockers.delete(owner);
}
export function isAssessmentNavigationBlocked(): boolean { return blockers.size > 0; }

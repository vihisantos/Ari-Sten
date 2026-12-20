/**
 * Browser QA adapter: keep demonstration-only silhouette choices in memory.
 * Never imports SQLite, writes browser storage, or stores patient information.
 */
type ChoiceKind = 'atual' | 'ideal';
export type SilhouetteChoice = number | null;
export interface SilhouetteDemo { atual: SilhouetteChoice; ideal: SilhouetteChoice }
let state: SilhouetteDemo = { atual: null, ideal: null };

export async function loadSilhouetteDemo(): Promise<SilhouetteDemo> {
  return { ...state };
}

export async function saveSilhouetteDemo(kind: ChoiceKind, number: number): Promise<void> {
  if (kind !== 'atual' && kind !== 'ideal') throw new Error('Tipo inválido.');
  if (!Number.isInteger(number) || number < 1 || number > 9) {
    throw new Error('Silhueta deve estar entre 1 e 9.');
  }
  state = { ...state, [kind]: number };
}

export async function clearSilhouetteDemo(): Promise<void> {
  state = { atual: null, ideal: null };
}

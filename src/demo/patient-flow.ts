/**
 * Pure helpers for the demo patient registration. No React, no persistence and
 * no clinical catalog rewrite: the name comes from the transcribed question
 * socio-q01 and the identifier is derived from the current in-memory count.
 */
import type { DemoAnswers } from './data';

export const patientNameAnswerId = 'socio-q01';

/** Name typed in the first question of the sociodemographic catalog. */
export function patientNameFromAnswers(answers: DemoAnswers): string {
  const value = answers[patientNameAnswerId];
  return typeof value === 'string' ? value.trim() : '';
}

/** Two-letter avatar text, derived only from the typed name. */
export function patientInitialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : '';
  return (first + last).toUpperCase() || '?';
}

/** Deterministic local id; no random value or clock is used in the demo. */
export function nextPatientId(count: number): string {
  return `paciente-local-${count + 1}`;
}

/** Registration only finishes when the identifying name was informed. */
export function canFinishPatient(answers: DemoAnswers): boolean {
  return patientNameFromAnswers(answers).length > 0;
}

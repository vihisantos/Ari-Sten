/**
 * Pure helpers for the demo patient registration. No React, no persistence and
 * no clinical catalog rewrite: the name comes from the transcribed question
 * socio-q01 and the identifier is derived from the current in-memory count.
 */
import type { DemoAnswerValue, DemoAnswers } from './data';

export const patientNameAnswerId = 'socio-q01';
export const patientBirthDateAnswerId = 'socio-q04';
export const patientAgeAnswerId = 'socio-q03';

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

/** Age in full years from a dd/mm/aaaa value; today is injectable for tests. */
export function ageFromBirthDate(value: DemoAnswerValue | undefined, today = new Date()): string {
  if (typeof value !== 'string') return '';
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return '';
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const birth = new Date(year, month - 1, day);
  if (birth.getFullYear() !== year || birth.getMonth() !== month - 1 || birth.getDate() !== day) return '';
  const currentMonth = today.getMonth() + 1;
  let age = today.getFullYear() - year;
  if (currentMonth < month || (currentMonth === month && today.getDate() < day)) age -= 1;
  return age >= 0 && age < 130 ? String(age) : '';
}

/** Type dd/mm/aaaa automatically, keeping only digits typed or pasted. */
export function formatBirthDateInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export interface PatientSummaryItem {
  id: string;
  label: string;
  value: string;
}

/** Campos exibidos no cartão do paciente à medida que são preenchidos. */
const patientSummaryFields = [
  { id: 'socio-q04', label: 'Nascimento' },
  { id: 'socio-q03', label: 'Idade' },
  { id: 'socio-q02', label: 'Sexo' },
  { id: 'socio-q05', label: 'Estado civil' },
  { id: 'socio-q06', label: 'Religião' },
  { id: 'socio-q07', label: 'Escolaridade' },
  { id: 'socio-q08', label: 'Filhos' },
  { id: 'socio-q11', label: 'Institucionalização' },
  { id: 'socio-q14', label: 'Renda' },
  { id: 'socio-q17', label: 'Saúde' },
  { id: 'socio-q19', label: 'Medicamentos' },
  { id: 'socio-q21', label: 'Tabagismo' },
  { id: 'socio-q23', label: 'Bebida alcoólica' },
] as const;

/** Resumo em memória, derivado das respostas atuais; nada é gravado fora do app. */
export function patientSummaryFromAnswers(answers: DemoAnswers): PatientSummaryItem[] {
  const birthDate = answers[patientBirthDateAnswerId];
  const derivedAge = ageFromBirthDate(birthDate);
  const items: PatientSummaryItem[] = [];
  for (const field of patientSummaryFields) {
    const raw = field.id === 'socio-q03' ? derivedAge || answers[field.id] : answers[field.id];
    const value = Array.isArray(raw) ? raw.join(', ') : typeof raw === 'string' ? raw.trim() : '';
    if (value) items.push({ id: field.id, label: field.label, value });
  }
  return items;
}

/** Closing terms need both explicit confirmations before finishing. */
export function canFinishTerms(confirmations: readonly boolean[]): boolean {
  return confirmations.length === 2 && confirmations.every(Boolean);
}

/** Store the masked birth date and keep the age field derived from it. */
export function applyBirthDateAnswer(
  answers: DemoAnswers,
  value: DemoAnswerValue,
  today = new Date(),
): DemoAnswers {
  const birthDate = formatBirthDateInput(typeof value === 'string' ? value : '');
  const next: DemoAnswers = { ...answers, [patientBirthDateAnswerId]: birthDate };
  const age = ageFromBirthDate(birthDate, today);
  if (age) next[patientAgeAnswerId] = age;
  else delete next[patientAgeAnswerId];
  return next;
}

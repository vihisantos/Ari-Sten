/**
 * Index of Charlson source catalog from Ari Sten transcription,
 * printed p.47 (PDF p.5). Reference-only: the conditions are not patient diagnoses.
 */
export const charlsonAgeGroups = [
  { label: '0 – 49 anos', minAge: 0, maxAge: 49, points: 0 },
  { label: '50 – 59 anos', minAge: 50, maxAge: 59, points: 1 },
  { label: '60 – 69 anos', minAge: 60, maxAge: 69, points: 2 },
  { label: '70 – 79 anos', minAge: 70, maxAge: 79, points: 3 },
  { label: '80 – 89 anos', minAge: 80, maxAge: 89, points: 4 },
  { label: '90 – 99 anos', minAge: 90, maxAge: 99, points: 5 },
] as const;

/** Faixa etária do índice, derivada da idade já calculada no cadastro. */
export function charlsonAgeGroupFor(age: string | number | undefined) {
  if (age === undefined || age === '') return null;
  const numericAge = typeof age === 'number' ? age : Number(age);
  if (!Number.isInteger(numericAge) || numericAge < 0 || numericAge > 99) return null;
  return charlsonAgeGroups.find(group => numericAge >= group.minAge && numericAge <= group.maxAge) ?? null;
}

export const charlsonConditions = [
  { label: 'Infarto do miocárdio', weight: 1 },
  { label: 'Insuficiência cardíaca congestiva', weight: 1 },
  { label: 'Doença vascular periférica', weight: 1 },
  { label: 'Demência', weight: 1 },
  { label: 'Doença cérebro-vascular', weight: 1 },
  { label: 'Doença pulmonar crônica', weight: 1 },
  { label: 'Doença tecido conjuntivo', weight: 1 },
  { label: 'Diabetes leve, sem complicação', weight: 1 },
  { label: 'Úlcera', weight: 1 },
  { label: 'Hemiplegia', weight: 2 },
  { label: 'Doença renal severa ou moderada', weight: 2 },
  { label: 'Diabetes com complicação', weight: 2 },
  { label: 'Tumor', weight: 2 },
  { label: 'Leucemia', weight: 2 },
  { label: 'Linfoma', weight: 2 },
  { label: 'Doença do fígado severa ou moderada', weight: 3 },
  { label: 'Tumor maligno, metástase', weight: 6 },
  { label: 'SIDA', weight: 6 },
] as const;

/** Condições são referências de pesos do instrumento, não diagnósticos do paciente. */
export const charlsonConditionsByWeight = [1, 2, 3, 6].map(weight => ({
  weight,
  conditions: charlsonConditions.filter(condition => condition.weight === weight),
}));
export const charlsonSource = {
  title: 'Índice de comorbidade de Charlson',
  driveDocumentId: '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv',
  printedPage: 47,
  pdfPage: 5,
  verifiedAgainstFacsimile: false,
  clinicalScoringEnabled: false,
} as const;
export const charlsonSections = [
  { id: 'charlson-referencia', title: 'Índice de comorbidade de Charlson' },
] as const;

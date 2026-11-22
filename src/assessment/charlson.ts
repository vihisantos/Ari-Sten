/**
 * Index of Charlson source catalog from Ari Sten ANEXOS_TRANSCRICAO_FIEL.md,
 * printed p.47 (PDF p.5). Read-only until source/facsimile validated.
 * The "90 – 89 anos" range is deliberately kept exactly as transcribed.
 */
export const charlsonAgeGroups = [
  { label: '0 – 49 anos', points: 0 },
  { label: '50 – 59 anos', points: 1 },
  { label: '60 – 69 anos', points: 2 },
  { label: '70 – 79 anos', points: 3 },
  { label: '80 – 89 anos', points: 4 },
  { label: '90 – 89 anos', points: 5, sourceInconsistent: true },
] as const;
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
export const charlsonSource = {
  title: 'Índice de comorbidade de Charlson',
  driveDocumentId: '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv',
  printedPage: 47,
  pdfPage: 5,
  verifiedAgainstFacsimile: false,
  clinicalScoringEnabled: false,
} as const;
export const charlsonSections = [
  { id: 'charlson-idade', title: 'Grupo etário' },
  { id: 'charlson-condicoes', title: 'Condições clínicas' },
] as const;

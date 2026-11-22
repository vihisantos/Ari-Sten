/** Ordem documental inicial; as perguntas serão mapeadas do PDF original. */
export const assessmentModules = [
  { id: 'sociodemografico', title: 'Questionário sociodemográfico', pages: '1–2' },
  { id: 'moca', title: 'MoCA', pages: '3–4' },
  { id: 'charlson', title: 'Índice de Charlson', pages: '5' },
  { id: 'mna', title: 'MNA', pages: '6' },
  { id: 'whoqol-old', title: 'WHOQOL-OLD', pages: '7–8' },
  { id: 'sppb', title: 'SPPB', pages: '9–12' },
  { id: 'preensao-palmar', title: 'Força de preensão palmar', pages: '13' },
  { id: 'tug', title: 'Timed Up and Go', pages: '14' },
  { id: 'gds', title: 'GDS', pages: '15' },
  { id: 'lawton', title: 'Lawton', pages: '16' },
  { id: 'silhuetas', title: 'Escala de 9 silhuetas', pages: '17' },
  { id: 'katz', title: 'Katz', pages: '18' },
] as const;

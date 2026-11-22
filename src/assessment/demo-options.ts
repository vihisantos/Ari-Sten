/**
 * Safe demo-only answer choices for the 27-question sociodemographic preview.
 * Free-text, dates, quantities and financial amounts are deliberately locked
 * until access control, encryption, protected backups and source validation.
 * Labels mirror the user's scanned form; they are not clinical scoring rules.
 */
export const demoOptions: Readonly<Record<number, readonly string[]>> = {
  2: ['Masculino', 'Feminino', 'Outro'],
  5: ['Solteiro(a)', 'Casado(a)', 'Viúvo(a)', 'Separado(a)/Divorciado(a)', 'Outro'],
  7: ['Analfabeto(a)', 'Sabe ler e escrever', 'Ensino fundamental incompleto', 'Ensino fundamental completo', 'Ensino médio', 'Ensino superior'],
  8: ['Sim', 'Não'],
  9: ['Sim, com frequência', 'Às vezes', 'Raramente', 'Nunca'],
  10: ['Sozinho(a)', 'Com a família', 'Com amigos', 'Em outra instituição', 'Outro'],
  12: ['Falta de cuidador familiar', 'Problemas de saúde', 'Questões financeiras', 'Vontade própria', 'Outro'],
  13: ['Aposentadoria', 'Pensão', 'Benefício social (BPC/LOAS)', 'Familiar', 'Outros'],
  15: ['Sim', 'Não', 'Parcialmente'],
  16: ['Sim', 'Não'],
  17: ['Muito boa', 'Boa', 'Regular', 'Ruim', 'Muito ruim'],
  18: ['Hipertensão', 'Diabetes', 'Doença cardíaca', 'Doença pulmonar', 'Alzheimer ou outro tipo de demência', 'Depressão', 'Outro(s)'],
  19: ['Sim', 'Não'],
  20: ['Sim', 'Não', 'Às vezes'],
  21: ['Sim', 'Não'],
  22: ['Sim', 'Não'],
  23: ['Sim', 'Não'],
  24: ['Sempre', 'Às vezes', 'Raramente', 'Nunca'],
  25: ['Sempre', 'Às vezes', 'Raramente', 'Nunca'],
  26: ['Sim', 'Não', 'Ocasionalmente'],
};
export const demoMultiSelect = new Set([18]);
export const demoLockedNumbers = [1, 3, 4, 6, 11, 14, 27] as const;

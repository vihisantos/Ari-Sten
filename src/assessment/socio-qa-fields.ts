/** QA-only fields derived from the existing 27-question transcription.
 * Preserve legacy string[] selections; new text/complements use a versioned
 * object. No scoring or clinical validation is implied. */
export type SocioField = { id: string; label: string; keyboard: 'default' | 'numeric' };
const plain = (id: string, label: string): SocioField => ({ id, label, keyboard: 'default' });
const numeric = (id: string, label: string): SocioField => ({ id, label, keyboard: 'numeric' });
const unconditional: Record<number, SocioField[]> = {
  1: [plain('initials', 'Iniciais')],
  3: [numeric('age', 'Idade em anos')],
  4: [plain('birthDate', 'Data de nascimento (DD/MM/AAAA)')],
  6: [plain('religion', 'Religião')],
  11: [numeric('years', 'Anos'), numeric('months', 'Meses')],
  14: [numeric('income', 'Renda mensal aproximada (R$)')],
  27: [plain('happiness', 'Uma palavra')],
};
const conditional: Record<number, { options: string[]; field: SocioField }> = {
  5: { options: ['Outro'], field: plain('other', 'Outro estado civil') },
  8: { options: ['Sim'], field: numeric('count', 'Quantos filhos?') },
  10: { options: ['Outro'], field: plain('other', 'Outro local de moradia') },
  12: { options: ['Outro'], field: plain('other', 'Outro motivo') },
  18: { options: ['Outro(s)'], field: plain('other', 'Outros diagnósticos') },
  19: { options: ['Sim'], field: numeric('count', 'Quantos medicamentos?') },
  24: { options: ['Sempre', 'Às vezes', 'Raramente'], field: plain('which', 'Qual atividade?') },
  25: { options: ['Sempre', 'Às vezes', 'Raramente'], field: plain('which', 'Qual atividade?') },
};
export function socioFields(number: number, selections: readonly string[]): SocioField[] {
  const extra = conditional[number];
  return [...(unconditional[number] ?? []), ...(extra && extra.options.some(v => selections.includes(v)) ? [extra.field] : [])];
}
export interface SocioAnswer { selections: string[]; fields: Record<string, string> }
export function emptySocioAnswer(): SocioAnswer { return { selections: [], fields: {} }; }
export function normalizeSocioAnswer(number: number, selections: string[], fields: Record<string, string>): SocioAnswer {
  const clean: Record<string, string> = {};
  for (const field of socioFields(number, selections)) {
    const value = fields[field.id];
    if (typeof value !== 'string') continue;
    if (value.length > 500) throw new Error('Campo excede o limite.');
    if (value.trim()) clean[field.id] = value;
  }
  return { selections: [...selections], fields: clean };
}
export function encodeSocioAnswer(answer: SocioAnswer): unknown {
  return Object.keys(answer.fields).length ? { version: 1, selections: answer.selections, fields: answer.fields } : answer.selections;
}
export function decodeSocioAnswer(number: number, value: unknown): SocioAnswer {
  if (Array.isArray(value) && value.every(v => typeof v === 'string')) return normalizeSocioAnswer(number, value, {});
  if (!value || typeof value !== 'object') throw new Error('Resposta incompatível.');
  const record = value as Record<string, unknown>;
  if (record.version !== 1 || !Array.isArray(record.selections) || !record.selections.every(v => typeof v === 'string') ||
      !record.fields || typeof record.fields !== 'object' || Array.isArray(record.fields)) throw new Error('Resposta incompatível.');
  const fields = record.fields as Record<string, unknown>;
  if (Object.values(fields).some(v => typeof v !== 'string')) throw new Error('Resposta incompatível.');
  const result = normalizeSocioAnswer(number, record.selections, fields as Record<string, string>);
  if (Object.keys(result.fields).length !== Object.keys(fields).length) throw new Error('Campos incompatíveis.');
  return result;
}

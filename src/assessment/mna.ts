/**
 * MNA® read-only source reference from ANEXOS_TRANSCRICAO_FIEL.md, printed p.48,
 * PDF p.6. Transcribed as supplied; not a clinically validated digital form.
 * No answers, BMI calculations, score aggregation or patient records.
 */
export interface MnaOption { readonly score: string; readonly text: string }
export interface MnaItem {
  readonly id: string;
  readonly letter: string;
  readonly section: 'Triagem' | 'Avaliação global';
  readonly prompt: string;
  readonly options?: readonly MnaOption[];
  readonly notes?: readonly string[];
}
export const mnaItems: readonly MnaItem[] = [
  { id: 'mna-a', letter: 'A', section: 'Triagem',
    prompt: 'Nos últimos três meses houve diminuição da ingestão alimentar devido a perda de apetite, problemas digestivos ou dificuldade para mastigar ou deglutir?',
    options: [{ score: '0', text: 'diminuição grave da ingesta' }, { score: '1', text: 'diminuição moderada da ingesta' }, { score: '2', text: 'sem diminuição da ingesta' }] },
  { id: 'mna-b', letter: 'B', section: 'Triagem', prompt: 'Perda de peso nos últimos 3 meses:',
    options: [{ score: '0', text: 'superior a três quilos' }, { score: '1', text: 'não sabe informar' }, { score: '2', text: 'entre um e três quilos' }, { score: '3', text: 'sem perda de peso' }] },
  { id: 'mna-c', letter: 'C', section: 'Triagem', prompt: 'Mobilidade:',
    options: [{ score: '0', text: 'restrito ao leito ou à cadeira de rodas' }, { score: '1', text: 'deambula mas não é capaz de sair de casa' }, { score: '2', text: 'normal' }] },
  { id: 'mna-d', letter: 'D', section: 'Triagem', prompt: 'Passou por algum stress psicológico ou doença aguda nos últimos três meses?',
    options: [{ score: '0', text: 'sim' }, { score: '2', text: 'não' }] },
  { id: 'mna-e', letter: 'E', section: 'Triagem', prompt: 'Problemas neuropsicológicos:',
    options: [{ score: '0', text: 'demência ou depressão graves' }, { score: '1', text: 'demência leve' }, { score: '2', text: 'sem problemas psicológicos' }] },
  { id: 'mna-f', letter: 'F', section: 'Triagem', prompt: 'Índice de Massa Corporal = peso em kg / (estatura em m)²:',
    options: [{ score: '0', text: 'IMC < 19' }, { score: '1', text: '19 ≤ IMC < 21' }, { score: '2', text: '21 ≤ IMC < 23' }, { score: '3', text: 'IMC ≥ 23' }] },
  { id: 'mna-g', letter: 'G', section: 'Avaliação global',
    prompt: 'O doente vive na sua própria casa (não em instituição geriátrica ou hospital)?',
    options: [{ score: '1', text: 'sim' }, { score: '0', text: 'não' }] },
  { id: 'mna-h', letter: 'H', section: 'Avaliação global', prompt: 'Utiliza mais de três medicamentos diferentes por dia?',
    options: [{ score: '0', text: 'sim' }, { score: '1', text: 'não' }] },
  { id: 'mna-i', letter: 'I', section: 'Avaliação global', prompt: 'Lesões de pele ou escaras?',
    options: [{ score: '0', text: 'sim' }, { score: '1', text: 'não' }] },
  { id: 'mna-j', letter: 'J', section: 'Avaliação global', prompt: 'Quantas refeições faz por dia?',
    options: [{ score: '0', text: 'uma refeição' }, { score: '1', text: 'duas refeições' }, { score: '2', text: 'três refeições' }] },
  { id: 'mna-k', letter: 'K', section: 'Avaliação global', prompt: 'O doente consome:',
    notes: [
      'pelo menos uma porção diária de leite ou derivados (leite, queijo, iogurte)? ☐ sim ☐ não',
      'duas ou mais porções semanais de leguminosas ou ovos? ☐ sim ☐ não',
      'carne, peixe ou aves todos os dias? ☐ sim ☐ não',
      'Pontuação: 0,0 = nenhuma ou uma resposta “sim”; 0,5 = duas respostas “sim”; 1,0 = três respostas “sim”.',
    ] },
  { id: 'mna-l', letter: 'L', section: 'Avaliação global',
    prompt: 'O doente consome duas ou mais porções diárias de fruta ou produtos hortícolas?',
    options: [{ score: '0', text: 'não' }, { score: '1', text: 'sim' }] },
  { id: 'mna-m', letter: 'M', section: 'Avaliação global',
    prompt: 'Quantos copos de líquidos (água, sumo, café, chá, leite) o doente consome por dia?',
    options: [{ score: '0,0', text: 'menos de três copos' }, { score: '0,5', text: 'três a cinco copos' }, { score: '1,0', text: 'mais de cinco copos' }] },
  { id: 'mna-n', letter: 'N', section: 'Avaliação global', prompt: 'Modo de se alimentar:',
    options: [{ score: '0', text: 'não é capaz de se alimentar sozinho' }, { score: '1', text: 'alimenta-se sozinho, porém com dificuldade' }, { score: '2', text: 'alimenta-se sozinho sem dificuldade' }] },
  { id: 'mna-o', letter: 'O', section: 'Avaliação global', prompt: 'O doente acredita ter algum problema nutricional?',
    options: [{ score: '0', text: 'acredita estar desnutrido' }, { score: '1', text: 'não sabe dizer' }, { score: '2', text: 'acredita não ter um problema nutricional' }] },
  { id: 'mna-p', letter: 'P', section: 'Avaliação global',
    prompt: 'Em comparação com outras pessoas da mesma idade, como considera o doente a sua própria saúde?',
    options: [{ score: '0,0', text: 'pior' }, { score: '0,5', text: 'não sabe' }, { score: '1,0', text: 'igual' }, { score: '2,0', text: 'melhor' }] },
  { id: 'mna-q', letter: 'Q', section: 'Avaliação global', prompt: 'Perímetro braquial (PB) em cm:',
    options: [{ score: '0,0', text: 'PB < 21' }, { score: '0,5', text: '21 ≤ PB ≤ 22' }, { score: '1,0', text: 'PB > 22' }] },
  { id: 'mna-r', letter: 'R', section: 'Avaliação global', prompt: 'Perímetro da perna (PP) em cm:',
    options: [{ score: '0', text: 'PP < 31' }, { score: '1', text: 'PP ≥ 31' }] },
] as const;

export const mnaInterpretation = {
  id: 'mna-interpretacao',
  title: 'Avaliação do Estado Nutricional',
  screening: [
    { range: '12–14 pontos', meaning: 'estado nutricional normal' },
    { range: '8–11 pontos', meaning: 'sob risco de desnutrição' },
    { range: '0–7 pontos', meaning: 'desnutrido' },
  ],
  global: [
    { range: 'de 24 a 30 pontos', meaning: 'estado nutricional normal' },
    { range: 'de 17 a 23,5 pontos', meaning: 'sob risco de desnutrição' },
    { range: 'menos de 17 pontos', meaning: 'desnutrido' },
  ],
  sourceInstructions: [
    'Responda à secção “Triagem”, preenchendo as caixas com os números adequados. Some os números da secção “Triagem”. Se a pontuação obtida for igual ou menor que 11, continue o preenchimento do questionário para obter a pontuação indicadora de desnutrição.',
    'Pontuação da Triagem (subtotal, máximo de 14 pontos): ______',
    'Para uma avaliação mais detalhada, continue com as perguntas G–R.',
    'Avaliação global (máximo 16 pontos): ______',
    'Pontuação da triagem: ______',
    'Pontuação total (máximo 30 pontos): ______',
  ],
} as const;

export const mnaSource = {
  title: 'Mini Nutritional Assessment — MNA®',
  driveDocumentId: '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv',
  imageName: 'pagina_06.jpg',
  printedPage: 48,
  pdfPage: 6,
  verifiedAgainstFacsimile: false,
  clinicalScoringEnabled: false,
} as const;


/** Pontuação da triagem conforme as regras fornecidas para o Ari Sten. */
export type MnaScreeningAnswer = {
  appetite: 0 | 1 | 2;
  weightLoss: 0 | 1 | 2 | 3;
  mobility: 0 | 1 | 2;
  acuteStress: 0 | 2;
  neuropsychological: 0 | 1 | 2;
};

export function scoreMnaBmi(weightKg: number, heightCm: number): 0 | 1 | 2 | 3 {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg <= 0 || heightCm <= 0) {
    throw new Error('Peso e altura válidos são necessários para calcular o IMC.');
  }
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  if (bmi < 19) return 0;
  if (bmi < 21) return 1;
  if (bmi < 23) return 2;
  return 3;
}

export function scoreMnaScreening(
  answers: MnaScreeningAnswer,
  weightKg: number,
  heightCm: number,
): number {
  const values = Object.values(answers);
  if (values.some(value => !Number.isInteger(value) || value < 0) ||
      answers.appetite > 2 || answers.weightLoss > 3 || answers.mobility > 2 ||
      answers.acuteStress > 2 || answers.neuropsychological > 2) {
    throw new Error('Resposta de triagem inválida.');
  }
  return values.reduce<number>((total, value) => total + value, 0) + scoreMnaBmi(weightKg, heightCm);
}

export function classifyMnaScreening(score: number): 'normal' | 'risk' | 'malnourished' {
  if (!Number.isFinite(score) || score < 0 || score > 14) {
    throw new Error('Pontuação da triagem deve estar entre 0 e 14.');
  }
  if (score >= 12) return 'normal';
  if (score >= 8) return 'risk';
  return 'malnourished';
}

/** A avaliação global só é oferecida quando a triagem fica em 11 pontos ou menos. */
export function shouldOfferMnaGlobalAssessment(screeningScore: number): boolean {
  if (!Number.isFinite(screeningScore) || screeningScore < 0 || screeningScore > 14) {
    throw new Error('Pontuação da triagem deve estar entre 0 e 14.');
  }
  return screeningScore <= 11;
}

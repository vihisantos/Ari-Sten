/**
 * Transcribed questions from the user's Drive file ANEXOS_TRANSCRICAO_FIEL.md,
 * Documento Escaneado 3(1).pdf, printed pages 43-44 (PDF pages 1-2).
 * Transcription is provisional: must be verified against page facsimiles before
 * clinical deployment. Do not edit/source-correct clinical wording here.
 * No clinical data writes are enabled by this source catalog.
 */
export interface SociodemographicQuestion {
  id: string;
  number: number;
  section: string;
  page: number;
  sourceText: string;
}

export const sociodemographicQuestions: readonly SociodemographicQuestion[] = [
  {
    "id": "socio-q01",
    "number": 1,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Nome (iniciais): ____________________________________"
  },
  {
    "id": "socio-q02",
    "number": 2,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Sexo: ☐ Masculino  ☐ Feminino  ☐ Outro"
  },
  {
    "id": "socio-q03",
    "number": 3,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Idade: ______ anos"
  },
  {
    "id": "socio-q04",
    "number": 4,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Data de nascimento: ____/____/______"
  },
  {
    "id": "socio-q05",
    "number": 5,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Estado civil: ☐ Solteiro(a)  ☐ Casado(a)  ☐ Viúvo(a)  ☐ Separado(a)/Divorciado(a)  ☐ Outro: __________"
  },
  {
    "id": "socio-q06",
    "number": 6,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Religião: ______________________________________"
  },
  {
    "id": "socio-q07",
    "number": 7,
    "section": "Dados pessoais",
    "page": 1,
    "sourceText": "Escolaridade: ☐ Analfabeto(a)  ☐ Sabe ler e escrever  ☐ Ensino fundamental incompleto  ☐ Ensino fundamental completo  ☐ Ensino médio  ☐ Ensino superior"
  },
  {
    "id": "socio-q08",
    "number": 8,
    "section": "Situação familiar e social",
    "page": 1,
    "sourceText": "Tem filhos? ☐ Sim  ☐ Não. Se sim, quantos? ______"
  },
  {
    "id": "socio-q09",
    "number": 9,
    "section": "Situação familiar e social",
    "page": 1,
    "sourceText": "Recebe visitas da família? ☐ Sim, com frequência  ☐ Às vezes  ☐ Raramente  ☐ Nunca"
  },
  {
    "id": "socio-q10",
    "number": 10,
    "section": "Situação familiar e social",
    "page": 1,
    "sourceText": "Antes de vir para a instituição, morava: ☐ Sozinho(a)  ☐ Com a família  ☐ Com amigos  ☐ Em outra instituição  ☐ Outro: ______________"
  },
  {
    "id": "socio-q11",
    "number": 11,
    "section": "Situação familiar e social",
    "page": 1,
    "sourceText": "Tempo de institucionalização: ______ anos / ______ meses"
  },
  {
    "id": "socio-q12",
    "number": 12,
    "section": "Situação familiar e social",
    "page": 1,
    "sourceText": "Motivo principal da institucionalização: ☐ Falta de cuidador familiar  ☐ Problemas de saúde  ☐ Questões financeiras  ☐ Vontade própria  ☐ Outro: __________________"
  },
  {
    "id": "socio-q13",
    "number": 13,
    "section": "Condições econômicas",
    "page": 1,
    "sourceText": "Fonte principal de renda: ☐ Aposentadoria  ☐ Pensão  ☐ Benefício social (BPC/LOAS)  ☐ Familiar  ☐ Outros"
  },
  {
    "id": "socio-q14",
    "number": 14,
    "section": "Condições econômicas",
    "page": 1,
    "sourceText": "Valor aproximado da renda mensal: R$ ____________"
  },
  {
    "id": "socio-q15",
    "number": 15,
    "section": "Condições econômicas",
    "page": 1,
    "sourceText": "Contribui financeiramente com a instituição? ☐ Sim  ☐ Não  ☐ Parcialmente"
  },
  {
    "id": "socio-q16",
    "number": 16,
    "section": "Condições econômicas",
    "page": 1,
    "sourceText": "Possui plano de saúde? ☐ Sim  ☐ Não"
  },
  {
    "id": "socio-q17",
    "number": 17,
    "section": "Condições de saúde percebida",
    "page": 2,
    "sourceText": "Como avalia sua saúde atualmente? ☐ Muito boa  ☐ Boa  ☐ Regular  ☐ Ruim  ☐ Muito ruim"
  },
  {
    "id": "socio-q18",
    "number": 18,
    "section": "Condições de saúde percebida",
    "page": 2,
    "sourceText": "Possui diagnóstico médico conhecido? (pode marcar mais de um): ☐ Hipertensão  ☐ Diabetes  ☐ Doença cardíaca  ☐ Doença pulmonar  ☐ Alzheimer ou outro tipo de demência  ☐ Depressão  ☐ Outro(s): ___________________________________"
  },
  {
    "id": "socio-q19",
    "number": 19,
    "section": "Condições de saúde percebida",
    "page": 2,
    "sourceText": "Usa medicamentos diariamente? ☐ Sim  ☐ Não. Se sim, quantos? _______"
  },
  {
    "id": "socio-q20",
    "number": 20,
    "section": "Condições de saúde percebida",
    "page": 2,
    "sourceText": "Necessita de ajuda para atividades do dia a dia (banho, alimentação, vestir-se)? ☐ Sim  ☐ Não  ☐ Às vezes"
  },
  {
    "id": "socio-q21",
    "number": 21,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Fuma atualmente? ☐ Sim  ☐ Não"
  },
  {
    "id": "socio-q22",
    "number": 22,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Já fumou no passado? ☐ Sim  ☐ Não"
  },
  {
    "id": "socio-q23",
    "number": 23,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Faz uso de bebida alcoólica? ☐ Sim  ☐ Não"
  },
  {
    "id": "socio-q24",
    "number": 24,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Participa das atividades da instituição (oficinas, exercícios, lazer)? ☐ Sempre  ☐ Às vezes  ☐ Raramente  ☐ Nunca. Se sim, qual: _________________________"
  },
  {
    "id": "socio-q25",
    "number": 25,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Participa das atividades fora da instituição (oficinas, exercícios, lazer)? ☐ Sempre  ☐ Às vezes  ☐ Raramente  ☐ Nunca. Se sim, qual: _________________________"
  },
  {
    "id": "socio-q26",
    "number": 26,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Costuma sair da instituição (acompanhado)? ☐ Sim  ☐ Não  ☐ Ocasionalmente"
  },
  {
    "id": "socio-q27",
    "number": 27,
    "section": "Hábitos e estilo de vida",
    "page": 2,
    "sourceText": "Se pudesse descrever “felicidade” em uma única palavra, qual seria?"
  }
];

export const sociodemographicSource = {
  title: 'Questionário Sociodemográfico – pessoas idosas institucionalizadas',
  driveFileId: '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv',
  printedPages: '43–44',
  pdfPages: '1–2',
  verifiedAgainstImages: false,
} as const;

/** Additional source fields are separate from the 27 numbered questions. */
export const sociodemographicSupportingFields = {
  participantIdentification: [
    'Código', 'Data da entrevista', 'Instituição', 'Entrevistador',
  ],
  observationHeading: 'Observações do entrevistador (campo livre)',
  ethicalNote: 'Este questionário destina-se exclusivamente a fins de pesquisa ou acompanhamento institucional. As informações são confidenciais e serão utilizadas apenas para fins científicos e/ou de melhoria da assistência prestada.',
} as const;

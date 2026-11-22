/**
 * WHOQOL–OLD read-only transcription supplied by Ari Sten (printed p.49–50).
 * Source: ANEXOS_TRANSCRICAO_FIEL.md in user's Drive. NOT validated clinically.
 * Scoring, saving answers, diagnosis, personal data entry and skip logic are disabled.
 */
export interface WhoqolOldQuestion {
  readonly id: string;
  readonly number: number;
  readonly page: 49 | 50;
  readonly question: string;
  readonly scale: 'extent' | 'satisfaction' | 'happiness' | 'senses';
  readonly options: readonly string[];
}
export const whoqolOldQuestions: readonly WhoqolOldQuestion[] = [
  {
    "id": "whoqol-q01",
    "number": 1,
    "page": 49,
    "question": "Até que ponto as perdas nos seus sentidos (por exemplo, audição, visão, paladar, olfato, tato), afetam a sua vida diária?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q02",
    "number": 2,
    "page": 49,
    "question": "Até que ponto a perda de, por exemplo, audição, visão, paladar, olfato, tato, afeta a sua capacidade de participar em atividades?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q03",
    "number": 3,
    "page": 49,
    "question": "Quanta liberdade você tem de tomar as suas próprias decisões?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q04",
    "number": 4,
    "page": 49,
    "question": "Até que ponto você sente que controla o seu futuro?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q05",
    "number": 5,
    "page": 49,
    "question": "O quanto você sente que as pessoas ao seu redor respeitam a sua liberdade?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q06",
    "number": 6,
    "page": 49,
    "question": "Quão preocupado você está com a maneira pela qual irá morrer?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q07",
    "number": 7,
    "page": 49,
    "question": "O quanto você tem medo de não poder controlar a sua morte?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q08",
    "number": 8,
    "page": 49,
    "question": "O quanto você tem medo de morrer?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q09",
    "number": 9,
    "page": 49,
    "question": "O quanto você teme sofrer dor antes de morrer?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q10",
    "number": 10,
    "page": 49,
    "question": "Até que ponto o funcionamento dos seus sentidos (por exemplo, audição, visão, paladar, olfato, tato) afeta a sua capacidade de interagir com outras pessoas?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q11",
    "number": 11,
    "page": 49,
    "question": "Até que ponto você consegue fazer as coisas que gostaria de fazer?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q12",
    "number": 12,
    "page": 49,
    "question": "Até que ponto você está satisfeito com as suas oportunidades para continuar alcançando outras realizações na sua vida?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q13",
    "number": 13,
    "page": 49,
    "question": "O quanto você sente que recebeu o reconhecimento que merece na sua vida?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q14",
    "number": 14,
    "page": 50,
    "question": "Até que ponto você sente que tem o suficiente para fazer em cada dia?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q15",
    "number": 15,
    "page": 50,
    "question": "Quão satisfeito você está com aquilo que alcançou na sua vida?",
    "scale": "satisfaction",
    "options": [
      "Muito insatisfeito (1)",
      "Insatisfeito (2)",
      "Nem satisfeito nem insatisfeito (3)",
      "Satisfeito (4)",
      "Muito satisfeito (5)"
    ]
  },
  {
    "id": "whoqol-q16",
    "number": 16,
    "page": 50,
    "question": "Quão satisfeito você está com a maneira com a qual você usa o seu tempo?",
    "scale": "satisfaction",
    "options": [
      "Muito insatisfeito (1)",
      "Insatisfeito (2)",
      "Nem satisfeito nem insatisfeito (3)",
      "Satisfeito (4)",
      "Muito satisfeito (5)"
    ]
  },
  {
    "id": "whoqol-q17",
    "number": 17,
    "page": 50,
    "question": "Quão satisfeito você está com o seu nível de atividade?",
    "scale": "satisfaction",
    "options": [
      "Muito insatisfeito (1)",
      "Insatisfeito (2)",
      "Nem satisfeito nem insatisfeito (3)",
      "Satisfeito (4)",
      "Muito satisfeito (5)"
    ]
  },
  {
    "id": "whoqol-q18",
    "number": 18,
    "page": 50,
    "question": "Quão satisfeito você está com as oportunidades que você tem para participar de atividades da comunidade?",
    "scale": "satisfaction",
    "options": [
      "Muito insatisfeito (1)",
      "Insatisfeito (2)",
      "Nem satisfeito nem insatisfeito (3)",
      "Satisfeito (4)",
      "Muito satisfeito (5)"
    ]
  },
  {
    "id": "whoqol-q19",
    "number": 19,
    "page": 50,
    "question": "Quão feliz você está com as coisas que você pode esperar daqui para frente?",
    "scale": "happiness",
    "options": [
      "Muito infeliz (1)",
      "Infeliz (2)",
      "Nem feliz nem infeliz (3)",
      "Feliz (4)",
      "Muito feliz (5)"
    ]
  },
  {
    "id": "whoqol-q20",
    "number": 20,
    "page": 50,
    "question": "Como você avaliaria o funcionamento dos seus sentidos (por exemplo, audição, visão, paladar, olfato, tato)?",
    "scale": "senses",
    "options": [
      "Muito ruim (1)",
      "Ruim (2)",
      "Nem ruim nem boa (3)",
      "Boa (4)",
      "Muito boa (5)"
    ]
  },
  {
    "id": "whoqol-q21",
    "number": 21,
    "page": 50,
    "question": "Até que ponto você tem um sentimento de companheirismo em sua vida?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q22",
    "number": 22,
    "page": 50,
    "question": "Até que ponto você sente amor em sua vida?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q23",
    "number": 23,
    "page": 50,
    "question": "Até que ponto você tem oportunidades para amar?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  },
  {
    "id": "whoqol-q24",
    "number": 24,
    "page": 50,
    "question": "Até que ponto você tem oportunidades para ser amado?",
    "scale": "extent",
    "options": [
      "Nada (1)",
      "Muito pouco (2)",
      "Mais ou menos (3)",
      "Bastante (4)",
      "Extremamente (5)"
    ]
  }
];
export const whoqolOldIntroductions = [
  {
    "start": 1,
    "text": "Por favor, tenha em mente os seus valores, esperanças, prazeres e preocupações. Pedimos que pense na sua vida nas duas últimas semanas."
  },
  {
    "start": 1,
    "text": "As seguintes questões perguntam sobre o quanto você tem tido certos sentimentos nas últimas duas semanas."
  },
  {
    "start": 10,
    "text": "As seguintes questões perguntam sobre quão completamente você fez ou se sentiu apto a fazer algumas coisas nas duas últimas semanas."
  },
  {
    "start": 15,
    "text": "As seguintes questões pedem a você que diga o quanto você se sentiu satisfeito, feliz ou bem sobre vários aspectos de sua vida nas duas últimas semanas."
  },
  {
    "start": 21,
    "text": "As seguintes questões se referem a qualquer relacionamento íntimo que você possa ter. Por favor, considere estas questões em relação a um companheiro ou uma pessoa próxima com a qual você pode compartilhar (dividir) sua intimidade mais do que com qualquer outra pessoa em sua vida."
  }
] as const;
export const whoqolOldSource = {
  title: 'QUALIDADE DE VIDA na pessoa idosa (WHOQOL – OLD)',
  driveDocumentId: '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv',
  printedPages: '49–50',
  pdfPages: '7–8',
  reviewedAgainstImages: false,
  clinicalScoringEnabled: false,
} as const;

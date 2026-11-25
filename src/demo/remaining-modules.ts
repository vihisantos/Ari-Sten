/** Transcrição do Drive ANEXOS_TRANSCRICAO_FIEL.md, páginas impressas 55–58 e 60.
 * Prévia não clínica. Conferir fac-símiles antes de liberar critérios/escores. */
import type { DemoSection, DemoField } from './assessment-flow';

export const gripInstructions = "A FMPP será aferida por meio de um dinamômetro. Para isso, serão realizadas três medidas da mão direita e três da mão esquerda, de forma intercalada, utilizando-se o maior valor obtido em ambas como o resultado do teste.\n\nAs medidas serão feitas com os indivíduos sentados, com as costas e os braços apoiados nos encostos, com o ombro relaxado e cotovelos flexionados a 90°.\n\nSerá solicitado que a pessoa idosa faça a maior força de compressão que conseguir sob a alça do aparelho enquanto o avaliador estimulará e observará a maior marcação.";
export const tugSteps = [
  "Sentar e levantar.",
  "Andar 3 metros.",
  "Dar a volta.",
  "Andar 3 metros.",
  "Sentar."
];
export const gdsItems = [
  {
    "id": "gds-q01",
    "prompt": "Está satisfeito(a) com sua vida?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q02",
    "prompt": "Diminuiu a maior parte de suas atividades e interesses?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q03",
    "prompt": "Sente que a vida está vazia?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q04",
    "prompt": "Aborrece-se com frequência?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q05",
    "prompt": "Sente-se de bem com a vida na maior parte do tempo?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q06",
    "prompt": "Teme que algo ruim possa lhe acontecer?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q07",
    "prompt": "Sente-se feliz a maior parte do tempo?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q08",
    "prompt": "Sente-se frequentemente desamparado(a)?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q09",
    "prompt": "Prefere ficar em casa a sair e fazer coisas novas?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q10",
    "prompt": "Acha que tem mais problemas de memória que a maioria?",
    "points": {
      "sim": 1,
      "não": 0
    }
  },
  {
    "id": "gds-q11",
    "prompt": "Acha que é maravilhoso estar vivo agora?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q12",
    "prompt": "Vale a pena viver como vive agora?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q13",
    "prompt": "Sente-se cheio(a) de energia?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q14",
    "prompt": "Acha que sua situação tem solução?",
    "points": {
      "não": 1,
      "sim": 0
    }
  },
  {
    "id": "gds-q15",
    "prompt": "Acha que tem muita gente em situação melhor?",
    "points": {
      "sim": 1,
      "não": 0
    }
  }
] as const;
export const lawtonItems = [
  {
    "id": "lawton-q01",
    "prompt": "O(a) Sr(a) consegue usar o telefone?"
  },
  {
    "id": "lawton-q02",
    "prompt": "O(a) Sr(a) consegue ir a locais distantes, usando algum transporte, sem necessidade de planejamentos especiais?"
  },
  {
    "id": "lawton-q03",
    "prompt": "O(a) Sr(a) consegue fazer compras?"
  },
  {
    "id": "lawton-q04",
    "prompt": "O(a) Sr(a) consegue preparar suas próprias refeições?"
  },
  {
    "id": "lawton-q05",
    "prompt": "O(a) Sr(a) consegue arrumar a casa?"
  },
  {
    "id": "lawton-q06",
    "prompt": "O(a) Sr(a) consegue fazer trabalhos manuais domésticos, como pequenos reparos?"
  },
  {
    "id": "lawton-q07",
    "prompt": "O(a) Sr(a) consegue lavar e passar sua roupa?"
  },
  {
    "id": "lawton-q08",
    "prompt": "O(a) Sr(a) consegue tomar seus remédios na dose e horários corretos?"
  },
  {
    "id": "lawton-q09",
    "prompt": "O(a) Sr(a) consegue cuidar de suas finanças?"
  }
] as const;
export const katzAreas = [
  {
    "id": "katz-q1",
    "title": "Banho",
    "instruction": "A avaliação da atividade “banhar-se” é realizada em relação ao uso do chuveiro, da banheira e ao ato de esfregar-se em qualquer uma dessas situações. Nessa função, além do padronizado para todas as outras, também são considerados independentes os idosos que receberem algum auxílio para banhar uma parte específica do corpo como, por exemplo, a região dorsal ou uma das extremidades.",
    "options": [
      "Não recebe assistência (entra e sai do banheiro sozinho se essa é usualmente utilizada para banho).",
      "Recebe assistência no banho somente para uma parte do corpo (como costas ou uma perna).",
      "Recebe assistência no banho em mais de uma parte do corpo."
    ]
  },
  {
    "id": "katz-q2",
    "title": "Vestir",
    "instruction": "Para avaliar a função “vestir-se” considera-se o ato de pegar as roupas no armário, bem como o ato de se vestir propriamente dito. Como roupas são compreendidas roupas íntimas, roupas externas, fechos e cintos. Calçar sapatos está excluído da avaliação. A designação de dependência é dada às pessoas que recebem alguma assistência pessoal ou que permanecem parcial ou totalmente despidas.",
    "options": [
      "Pega as roupas e se veste completamente sem assistência.",
      "Pega as roupas e se veste sem assistência, exceto para amarrar os sapatos.",
      "Recebe assistência para pegar as roupas ou para vestir-se ou permanece parcial ou totalmente despido."
    ]
  },
  {
    "id": "katz-q3",
    "title": "Banheiro",
    "instruction": "A função “ir ao banheiro” compreende o ato de ir ao banheiro para excreções, higienizar-se e arrumar as próprias roupas. Os idosos considerados independentes podem ou não utilizar algum equipamento ou ajuda mecânica para desempenhar a função sem que isso altere sua classificação. Dependentes são aqueles que recebem qualquer auxílio direto ou que não desempenham a função. Aqueles que utilizam “papagaios” ou “comadres” também são considerados dependentes.",
    "options": [
      "Vai ao banheiro, higieniza-se e veste após as eliminações sem assistência (pode utilizar objetos de apoio como bengala, andador, barras de apoio ou cadeira de rodas e pode utilizar comadre ou urinol à noite esvaziando por si mesmo pela manhã).",
      "Recebe assistência para ir ao banheiro ou para higienizar-se ou para vestir-se após as eliminações ou para usar o urinol ou comadre à noite.",
      "Não vai ao banheiro para urinar ou evacuar."
    ]
  },
  {
    "id": "katz-q4",
    "title": "Transferência",
    "instruction": "A função “transferência” é avaliada pelo movimento desempenhado pelo idoso para sair da cama e sentar-se em uma cadeira e vice-versa. Como na função anterior, o uso de equipamento ou suporte mecânico não altera a classificação de independência para a função. Dependentes são as pessoas que recebem qualquer auxílio em qualquer das transferências ou que não executam uma ou mais transferências.",
    "options": [
      "Deita-se e levanta-se da cama ou da cadeira sem assistência (pode utilizar um objeto de apoio como bengala ou andador).",
      "Deita-se e levanta-se da cama ou da cadeira com auxílio.",
      "Não sai da cama."
    ]
  },
  {
    "id": "katz-q5",
    "title": "Continência",
    "instruction": "“Continência” refere-se ao ato inteiramente autocontrolado de urinar ou defecar. A dependência está relacionada à presença de incontinência total ou parcial em qualquer das funções. Qualquer tipo de controle externo como enemas, cateterização ou uso regular de fraldas classifica a pessoa como dependente.",
    "options": [
      "Tem controle sobre as funções de urinar e evacuar.",
      "Tem “acidentes” ocasionais. “Acidentes” = perdas urinárias ou fecais.",
      "Supervisão para controlar urina e fezes, utiliza cateterismo ou é incontinente."
    ]
  },
  {
    "id": "katz-q6",
    "title": "Alimentação",
    "instruction": "A função “alimentação” relaciona-se ao ato de dirigir a comida do prato (ou similar) à boca. O ato de cortar os alimentos ou prepará-los está excluído da avaliação. Dependentes são as pessoas que recebem qualquer assistência pessoal. Aqueles que não se alimentam sem ajuda ou que utilizam sondas para se alimentarem são considerados dependentes.",
    "options": [
      "Alimenta-se sem assistência.",
      "Alimenta-se sem assistência, exceto para cortar carne ou passar manteiga no pão.",
      "Recebe assistência para se alimentar ou é alimentado parcial ou totalmente por sonda enteral ou parenteral."
    ]
  }
] as const;
export const lawtonOptions = ['Sem ajuda', 'Com ajuda parcial', 'Não consegue'] as const;
const demoHelper = 'Resposta fictícia. Não informe dados reais. Nenhum escore é calculado.';
function measure(id: string, label: string): DemoField {
  return { kind: 'text', id, label, keyboard: 'numeric', placeholder: 'Valor de teste', helper: demoHelper };
}
export const remainingDemoSections: Partial<Record<string, DemoSection[]>> = {
  'preensao-palmar': [{
    id: 'preensao-medidas', title: 'Força de preensão palmar',
    caption: gripInstructions + '\n\nRegistro manual em kgf. Pontos de corte pendentes de conferência na imagem original; sem cálculo.',
    fields: [1, 2, 3].flatMap(n => [
      measure(`preensao-direita-${n}`, `Mão direita — medida ${n} (kgf)`),
      measure(`preensao-esquerda-${n}`, `Mão esquerda — medida ${n} (kgf)`),
    ]),
  }],
  tug: [{
    id: 'tug-tempo', title: 'Timed Up and Go',
    caption: tugSteps.map((step, index) => `Etapa ${index + 1}: ${step}`).join('\n') + '\n\nRegistro manual em segundos. Diagrama e critérios originais pendentes de conferência; sem classificação.',
    fields: [measure('tug-segundos', 'Tempo do teste (segundos)')],
  }],
  gds: [{
    id: 'gds-questoes', title: 'Escala de Depressão Geriátrica — GDS',
    caption: 'Página impressa 57. Respostas Sim ou Não; sem pontuação automática.',
    fields: gdsItems.map(item => ({ kind: 'radio', id: item.id, label: item.prompt, options: ['Sim', 'Não'], helper: demoHelper })),
  }],
  lawton: [{
    id: 'lawton-atividades', title: 'Escala de Lawton',
    caption: 'Página impressa 58. Nove atividades; sem pontuação automática.',
    fields: lawtonItems.map(item => ({ kind: 'radio', id: item.id, label: item.prompt, options: lawtonOptions, helper: demoHelper })),
  }],
  katz: katzAreas.map(area => ({
    id: `katz-area-${area.id}`, title: area.title,
    caption: 'Para cada área de funcionamento listada abaixo assinale a descrição que melhor se aplica. A palavra “assistência” significa supervisão, orientação ou auxílio pessoal.\n\n' + area.instruction,
    fields: [{ kind: 'radio', id: area.id, label: area.title, options: area.options, helper: demoHelper }],
  })),
};

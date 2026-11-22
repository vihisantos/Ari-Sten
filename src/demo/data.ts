/**
 * Conteúdo exclusivamente fictício da demonstração Expo Go.
 * Nenhum registro, repositório, banco clínico ou serviço externo é utilizado aqui.
 */

/** Respostas fictícias em memória; nunca gravadas em banco ou serviço externo. */
export type DemoAnswerValue = string | string[];
export type DemoAnswers = Record<string, DemoAnswerValue>;

export interface DemoPatient {
  id: string;
  name: string;
  initials: string;
  situation: string;
  module: string;
  note: string;
}

export const demoPatients: DemoPatient[] = [
  {
    id: 'demo-001',
    name: 'Paciente Fictício 01',
    initials: 'PF',
    situation: 'Aguardando avaliação',
    module: 'Questionário sociodemográfico',
    note: 'Registro ilustrativo para navegação visual. Nenhuma informação pessoal.',
  },
  {
    id: 'demo-002',
    name: 'Paciente Fictício 02',
    initials: 'PF',
    situation: 'Prévia em andamento',
    module: 'MoCA',
    note: 'Exemplo de estágio: formulário transcrito em prévia somente leitura.',
  },
  {
    id: 'demo-003',
    name: 'Paciente Fictício 03',
    initials: 'PF',
    situation: 'Prévia em andamento',
    module: 'SPPB',
    note: 'Exemplo de estágio: quatro páginas originais disponíveis offline.',
  },
  {
    id: 'demo-004',
    name: 'Paciente Fictício 04',
    initials: 'PF',
    situation: 'Aguardando avaliação',
    module: 'Escala de 9 silhuetas',
    note: 'Exemplo de estágio: demonstração visual interativa.',
  },
  {
    id: 'demo-005',
    name: 'Paciente Fictício 05',
    initials: 'PF',
    situation: 'Estrutura em preparação',
    module: 'GDS',
    note: 'Exemplo de estágio: módulo registrado, ainda sem questões transcritas.',
  },
];

export interface DemoHistoryEntry {
  id: string;
  patient: string;
  module: string;
  when: string;
  state: string;
}

export const demoHistory: DemoHistoryEntry[] = [
  {
    id: 'hist-demo-001',
    patient: 'Paciente Fictício 02',
    module: 'MoCA',
    when: 'Data ilustrativa',
    state: 'Prévia explorada — sem escore',
  },
  {
    id: 'hist-demo-002',
    patient: 'Paciente Fictício 03',
    module: 'SPPB',
    when: 'Data ilustrativa',
    state: 'Prévia explorada — sem escore',
  },
  {
    id: 'hist-demo-003',
    patient: 'Paciente Fictício 04',
    module: 'Escala de 9 silhuetas',
    when: 'Data ilustrativa',
    state: 'Demonstração visual — sem escore',
  },
];

export const demoNotice =
  'Não use dados reais de pacientes. Todos os nomes, situações e históricos são fictícios e existem apenas para demonstrar a navegação.';

export interface DemoProfessor {
  name: string;
  role: string;
  bio: string;
}

/** Identity used only by the demo profile bubble and profile screen. */
export const demoProfessor: DemoProfessor = {
  name: 'Professor Fictício',
  role: 'Fisioterapeuta • somente demonstração',
  bio: 'Perfil ilustrativo para mostrar a navegação. Nenhuma informação aqui corresponde a uma pessoa real.',
};

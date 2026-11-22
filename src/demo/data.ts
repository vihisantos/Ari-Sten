/**
 * Conteúdo exclusivamente local da demonstração Expo Go.
 * Nenhum registro, repositório, banco clínico ou serviço externo é utilizado aqui.
 */

/** Respostas digitadas na demo em memória; nunca gravadas em banco ou serviço externo. */
export type DemoAnswerValue = string | string[];
export type DemoAnswers = Record<string, DemoAnswerValue>;

/** Paciente criado durante a demonstração, mantido apenas enquanto o app está aberto. */
export interface DemoPatientRecord {
  id: string;
  name: string;
  initials: string;
  answers: DemoAnswers;
  /** Rascunho criado automaticamente assim que o nome é digitado. */
  draft?: boolean;
}

export interface DemoHistoryEntry {
  id: string;
  patient: string;
  module: string;
  when: string;
  state: string;
}

export const demoNotice =
  'Não informe dados reais de pacientes. O nome e as respostas ficam apenas na memória desta demonstração e desaparecem ao fechar o app.';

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

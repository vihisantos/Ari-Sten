/** Pure data for the "where do you want to start?" module cards. */
import { assessmentModules } from '../assessment/module-order';
import type { DemoIconName } from './assessment-flow';

export interface DemoModuleChoice {
  index: number;
  id: string;
  title: string;
  caption: string;
  pages: string;
  icon: DemoIconName;
}

const moduleDetails: Record<string, { caption: string; icon: DemoIconName }> = {
  sociodemografico: { caption: 'Identificação, dados pessoais e contexto social', icon: 'person-outline' },
  moca: { caption: 'Rastreio cognitivo, orientação, memória e atenção', icon: 'star-outline' },
  charlson: { caption: 'Condições clínicas e comorbidades conhecidas', icon: 'heart-outline' },
  mna: { caption: 'Triagem nutricional, alimentação e peso', icon: 'fitness-outline' },
  'whoqol-old': { caption: 'Percepção de qualidade de vida na velhice', icon: 'happy-outline' },
  sppb: { caption: 'Equilíbrio, velocidade da marcha e desempenho físico', icon: 'walk-outline' },
  'preensao-palmar': { caption: 'Medição da força manual de preensão', icon: 'body-outline' },
  tug: { caption: 'Teste de levantar, caminhar e sentar', icon: 'analytics-outline' },
  gds: { caption: 'Rastreio de sintomas depressivos e humor', icon: 'medkit-outline' },
  lawton: { caption: 'Autonomia em tarefas do cotidiano', icon: 'home-outline' },
  silhuetas: { caption: 'Percepção da própria imagem corporal', icon: 'images-outline' },
  katz: { caption: 'Independência nas atividades básicas diárias', icon: 'checkmark-circle-outline' },
};

/** Cards follow the original 12-module order; tapping one starts from there. */
export const demoModuleChoices: readonly DemoModuleChoice[] = assessmentModules.map((module, index) => ({
  index,
  id: module.id,
  title: module.title,
  caption: moduleDetails[module.id]?.caption ?? 'Módulo da avaliação',
  pages: `Páginas ${module.pages}`,
  icon: moduleDetails[module.id]?.icon ?? 'cube-outline',
}));

/** One shared icon source for the picker cards and the assessment header. */
export function moduleIconFor(id: string): DemoIconName {
  return moduleDetails[id]?.icon ?? 'cube-outline';
}

/** The chosen module runs first, then the original order continues to the end. */
export function remainingModulesCount(startIndex: number): number {
  if (startIndex <= 0) return demoModuleChoices.length;
  return Math.max(0, demoModuleChoices.length - startIndex);
}

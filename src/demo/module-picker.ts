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
  sociodemografico: { caption: 'Identificação e dados gerais', icon: 'person-outline' },
  moca: { caption: 'Rastreio cognitivo', icon: 'star-outline' },
  charlson: { caption: 'Comorbidades', icon: 'heart-outline' },
  mna: { caption: 'Estado nutricional', icon: 'fitness-outline' },
  'whoqol-old': { caption: 'Qualidade de vida', icon: 'happy-outline' },
  sppb: { caption: 'Força e mobilidade', icon: 'walk-outline' },
  'preensao-palmar': { caption: 'Força de preensão', icon: 'body-outline' },
  tug: { caption: 'Equilíbrio e marcha', icon: 'analytics-outline' },
  gds: { caption: 'Humor e bem-estar', icon: 'medkit-outline' },
  lawton: { caption: 'Atividades instrumentais', icon: 'home-outline' },
  silhuetas: { caption: 'Imagem corporal', icon: 'images-outline' },
  katz: { caption: 'Atividades básicas', icon: 'checkmark-circle-outline' },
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

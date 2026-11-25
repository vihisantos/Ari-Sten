/**
 * Single source of truth for the demo shell destinations.
 * Pure data + transitions only, so navigation behavior can be tested without
 * React Native. No clinical screen or route is registered here.
 */
export type DemoScreen =
  | 'inicio'
  | 'pacientes'
  | 'novo-paciente'
  | 'escolher-modulo'
  | 'avaliacoes'
  | 'termos'
  | 'historico'
  | 'configuracoes'
  | 'perfil';

export type DemoIconName =
  | 'home-outline'
  | 'person-outline'
  | 'star-outline'
  | 'cube-outline'
  | 'settings-outline';

export interface DemoNavItem {
  id: DemoScreen;
  label: string;
  /** Outline glyphs, matching the five icons in Figma "Rectangle 1". */
  icon: DemoIconName;
}

/**
 * Order follows the five demo destinations. The last destination is called
 * "Ajustes" in the navbar; its screen id stays stable for existing callers.
 * Figma uses the active circle (not a filled glyph) as the selected affordance.
 */
export const demoNavigation: readonly DemoNavItem[] = [
  { id: 'inicio', label: 'Início', icon: 'home-outline' },
  { id: 'pacientes', label: 'Pacientes', icon: 'person-outline' },
  { id: 'avaliacoes', label: 'Avaliações', icon: 'star-outline' },
  { id: 'historico', label: 'Histórico', icon: 'cube-outline' },
  { id: 'configuracoes', label: 'Ajustes', icon: 'settings-outline' },
];

export function isNavSelected(current: DemoScreen, candidate: DemoScreen): boolean {
  return current === candidate;
}

export function navLabelFor(id: DemoScreen): string {
  return demoNavigation.find(item => item.id === id)?.label ?? '';
}

/** Pressing a destination always resolves to its stable screen id. */
export function screenAfterNavPress(current: DemoScreen, pressed: DemoScreen): DemoScreen {
  return demoNavigation.some(item => item.id === pressed) ? pressed : current;
}

/** Module choice and closing terms belong to the Avaliações tab highlight. */
export function isAssessmentStage(screen: DemoScreen): boolean {
  return screen === 'avaliacoes' || screen === 'escolher-modulo' || screen === 'termos';
}

/** Telas com progresso próprio: a rolagem é guardada e restaurada ao trocar de aba. */
export function isProgressScreen(screen: DemoScreen): boolean {
  return screen === 'avaliacoes' || screen === 'novo-paciente';
}

/** Telas que representam uma saída temporária da avaliação, não navegação do formulário. */
export function isTemporaryExitScreen(screen: DemoScreen): boolean {
  return screen === 'inicio'
    || screen === 'pacientes'
    || screen === 'historico'
    || screen === 'configuracoes'
    || screen === 'perfil';
}

/** Só a volta de uma saída temporária restaura a rolagem guardada. */
export function isScrollResumeTransition(previous: DemoScreen, next: DemoScreen): boolean {
  return isProgressScreen(next) && isTemporaryExitScreen(previous);
}

/** Profile has no tab: remember where it was opened so Voltar can go back. */
export function profileReturnScreen(from: DemoScreen): DemoScreen {
  return from === 'perfil' ? 'inicio' : from;
}

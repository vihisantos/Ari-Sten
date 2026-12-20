/**
 * Navegação pura e offline. Nenhuma resposta é persistida aqui: isso pertence
 * ao módulo de sessão (#5), que deve usar IDs estáveis do protocolo validado.
 */
export type AssessmentItemKind = 'question' | 'instruction' | 'measurement' | 'media' | 'drawing';
export type AnswerStatus = 'pending' | 'answered' | 'skipped' | 'not_applicable';

export interface AssessmentItem {
  id: string;
  title: string;
  kind: AssessmentItemKind;
  /** Somente itens que admitem N/A podem receber esse status. */
  allowsNotApplicable?: boolean;
}

export interface AssessmentModule {
  id: string;
  title: string;
  items: readonly AssessmentItem[];
}

export interface AssessmentCursor {
  moduleId: string;
  itemId: string;
}

export interface ModuleProgress {
  moduleId: string;
  answered: number;
  skipped: number;
  notApplicable: number;
  pending: number;
  total: number;
  complete: boolean;
}

export type StatusMap = Readonly<Record<string, AnswerStatus | undefined>>;

function isCounted(item: AssessmentItem): boolean {
  return item.kind !== 'instruction';
}

export function validateProtocol(modules: readonly AssessmentModule[]): void {
  if (modules.length === 0) throw new Error('O protocolo precisa ter módulos.');
  const moduleIds = new Set<string>();
  const itemIds = new Set<string>();
  for (const module of modules) {
    if (!module.id.trim() || !module.title.trim()) throw new Error('Módulo sem identificação.');
    if (moduleIds.has(module.id)) throw new Error('Módulo duplicado: ' + module.id);
    moduleIds.add(module.id);
    if (module.items.length === 0) throw new Error('Módulo sem itens: ' + module.id);
    for (const item of module.items) {
      if (!item.id.trim() || !item.title.trim()) throw new Error('Item sem identificação.');
      if (itemIds.has(item.id)) throw new Error('Item duplicado: ' + item.id);
      itemIds.add(item.id);
    }
  }
}

export function orderedCursors(modules: readonly AssessmentModule[]): AssessmentCursor[] {
  validateProtocol(modules);
  return modules.flatMap(module =>
    module.items.map(item => ({ moduleId: module.id, itemId: item.id })),
  );
}

export function firstCursor(modules: readonly AssessmentModule[]): AssessmentCursor {
  return orderedCursors(modules)[0];
}

export function jumpTo(
  modules: readonly AssessmentModule[], moduleId: string, itemId?: string,
): AssessmentCursor {
  const cursors = orderedCursors(modules);
  const found = cursors.find(cursor =>
    cursor.moduleId === moduleId && (itemId === undefined || cursor.itemId === itemId),
  );
  if (!found) throw new Error('Módulo ou item inexistente no protocolo.');
  return found;
}

export function moveCursor(
  modules: readonly AssessmentModule[], current: AssessmentCursor, direction: 'next' | 'previous',
): AssessmentCursor | null {
  const cursors = orderedCursors(modules);
  const index = cursors.findIndex(c => c.moduleId === current.moduleId && c.itemId === current.itemId);
  if (index === -1) throw new Error('Posição atual não pertence ao protocolo.');
  const target = cursors[index + (direction === 'next' ? 1 : -1)];
  return target ?? null;
}

export function resolveStatus(
  item: AssessmentItem, status: AnswerStatus | undefined,
): AnswerStatus {
  if (item.kind === 'instruction') return 'answered';
  if (status === 'not_applicable' && !item.allowsNotApplicable) {
    throw new Error('Não se aplica não é permitido para este item.');
  }
  return status ?? 'pending';
}

export function moduleProgress(module: AssessmentModule, statuses: StatusMap): ModuleProgress {
  const progress: ModuleProgress = {
    moduleId: module.id, answered: 0, skipped: 0,
    notApplicable: 0, pending: 0, total: 0, complete: false,
  };
  for (const item of module.items) {
    if (!isCounted(item)) continue;
    progress.total++;
    const status = resolveStatus(item, statuses[item.id]);
    if (status === 'answered') progress.answered++;
    else if (status === 'skipped') progress.skipped++;
    else if (status === 'not_applicable') progress.notApplicable++;
    else progress.pending++;
  }
  progress.complete = progress.total > 0 && progress.answered + progress.notApplicable === progress.total;
  return progress;
}

export function overallProgress(modules: readonly AssessmentModule[], statuses: StatusMap) {
  validateProtocol(modules);
  const perModule = modules.map(module => moduleProgress(module, statuses));
  return {
    total: perModule.reduce((n, module) => n + module.total, 0),
    answered: perModule.reduce((n, module) => n + module.answered, 0),
    skipped: perModule.reduce((n, module) => n + module.skipped, 0),
    pending: perModule.reduce((n, module) => n + module.pending, 0),
    notApplicable: perModule.reduce((n, module) => n + module.notApplicable, 0),
    completeModules: perModule.filter(module => module.complete).length,
    perModule,
  };
}

/** Retoma pela primeira pergunta pendente; itens pulados permanecem pendentes até serem respondidos ou marcados como N/A. */
export function firstPendingInModule(
  module: AssessmentModule, statuses: StatusMap,
): AssessmentCursor | null {
  const item = module.items.find(item =>
    isCounted(item) && ['pending', 'skipped'].includes(resolveStatus(item, statuses[item.id])),
  );
  return item ? { moduleId: module.id, itemId: item.id } : null;
}


/** Primeira pergunta pendente do protocolo inteiro, respeitando a ordem interna dos módulos. */
export function firstPendingCursor(
  modules: readonly AssessmentModule[],
  statuses: StatusMap,
): AssessmentCursor | null {
  validateProtocol(modules);
  for (const module of modules) {
    const cursor = firstPendingInModule(module, statuses);
    if (cursor) return cursor;
  }
  return null;
}

/** Estado resumido do módulo para o índice global do paciente. */
export function moduleCompletionState(
  module: AssessmentModule,
  statuses: StatusMap,
): 'not_started' | 'in_progress' | 'completed' {
  const progress = moduleProgress(module, statuses);
  if (progress.answered + progress.notApplicable + progress.skipped === 0) return 'not_started';
  return progress.complete ? 'completed' : 'in_progress';
}

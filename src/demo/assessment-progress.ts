import { revealedFields, type DemoCursor, type DemoField, type DemoSectionLayout, type DemoSection } from './assessment-flow.ts';
import type { DemoAnswers } from './data';
import type { DrawStroke } from './visuospatial-drawing';

/** Desenhos em memória, indexados pelo id do exercício da demo. */
export type DemoDrawings = Record<string, readonly DrawStroke[]>;

export const firstDemoCursor: DemoCursor = { moduleIndex: 0, sectionIndex: 0, pageIndex: 0 };
/** Percentage of questions answered in the visible path, including active follow-ups. */
export function answeredProgressForSections(
  sections: readonly DemoSection[],
  answers: DemoAnswers,
  drawings: DemoDrawings = {},
): number {
  let total = 0;
  let answered = 0;
  const visit = (field: DemoField) => {
    if (field.kind === 'reference') return;
    total += 1;
    const value = answers[field.id];
    const hasAnswer = field.kind === 'interactive'
      ? (drawings[field.id]?.length ?? 0) > 0
      : typeof value === 'string'
        ? value.trim().length > 0
        : Array.isArray(value) && value.length > 0;
    if (hasAnswer) answered += 1;
    if (field.kind === 'radio' || field.kind === 'check') {
      revealedFields(field, answers).forEach(visit);
    }
  };
  sections.forEach(section => section.fields.forEach(visit));
  return total === 0 ? 0 : Math.round((answered / total) * 100);
}


export function demoCursorAtModule(moduleIndex: number): DemoCursor {
  return { moduleIndex, sectionIndex: 0, pageIndex: 0 };
}

export type StrokeUpdate = readonly DrawStroke[] | ((previous: readonly DrawStroke[]) => readonly DrawStroke[]);

export function resolveStrokes(current: readonly DrawStroke[], update: StrokeUpdate): readonly DrawStroke[] {
  return typeof update === 'function' ? update(current) : update;
}

export function withDrawing(
  drawings: DemoDrawings,
  key: string,
  strokes: readonly DrawStroke[],
): DemoDrawings {
  return drawings[key] === strokes ? drawings : { ...drawings, [key]: strokes };
}

export function clampIndex(index: number, length: number): number {
  if (!Number.isFinite(index) || length <= 0) return 0;
  return Math.min(Math.max(Math.trunc(index), 0), length - 1);
}

export function clampCursorToModules(cursor: DemoCursor, moduleCount: number): DemoCursor {
  const moduleIndex = clampIndex(cursor.moduleIndex, moduleCount);
  return moduleIndex === cursor.moduleIndex
    ? cursor
    : { ...cursor, moduleIndex };
}

export function sameCursor(left: DemoCursor, right: DemoCursor): boolean {
  return left.moduleIndex === right.moduleIndex
    && left.sectionIndex === right.sectionIndex
    && left.pageIndex === right.pageIndex;
}

/** Nunca deixa um cursor salvo apontar para uma seção ou quadro inexistente. */
export function clampCursorToLayouts(
  cursor: DemoCursor,
  layouts: readonly DemoSectionLayout[],
): DemoCursor {
  const sectionIndex = clampIndex(cursor.sectionIndex, layouts.length);
  const pages = layouts[sectionIndex]?.pages.length ?? 0;
  const pageIndex = clampIndex(cursor.pageIndex, pages);
  return sameCursor(cursor, { moduleIndex: cursor.moduleIndex, sectionIndex, pageIndex })
    ? cursor
    : { moduleIndex: cursor.moduleIndex, sectionIndex, pageIndex };
}

/**
 * Ao mudar o tamanho da tela, a paginação muda (3 campos no celular, 5 no tablet).
 * Em vez de confiar só no número do quadro, procuramos o campo que estava visível
 * e abrimos o quadro que o contém na nova paginação.
 */
export function reconcileCursorAfterLayoutChange(
  cursor: DemoCursor,
  layouts: readonly DemoSectionLayout[],
  visibleFieldIds: readonly string[],
): DemoCursor {
  const safe = clampCursorToLayouts(cursor, layouts);
  if (visibleFieldIds.length === 0) return safe;
  for (let sectionIndex = 0; sectionIndex < layouts.length; sectionIndex++) {
    const pages = layouts[sectionIndex].pages;
    for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
      const ids = pages[pageIndex].fields.map(field => field.id);
      if (visibleFieldIds.some(id => ids.includes(id))) {
        const found = { moduleIndex: cursor.moduleIndex, sectionIndex, pageIndex };
        return sameCursor(safe, found) ? safe : found;
      }
    }
  }
  return safe;
}

/**
 * Só devolve um offset quando o conteúdo já foi medido. Assim a restauração
 * não rola um ScrollView que ainda não conhece a altura da nova tela.
 */
export function clampScrollOffset(
  savedY: number,
  contentHeight: number,
  viewportHeight: number,
): number | null {
  if (!Number.isFinite(savedY) || !Number.isFinite(contentHeight) || !Number.isFinite(viewportHeight)) {
    return null;
  }
  if (contentHeight <= 0 || viewportHeight <= 0) return null;
  const maxY = Math.max(0, contentHeight - viewportHeight);
  return Math.max(0, Math.min(savedY, maxY));
}

export interface ProgressDescription {
  module: string;
  section: string;
  frame: number;
  frames: number;
  label: string;
}

/** Texto curto e somente demonstrativo para os cartões de retomada. */
export function describeProgress(
  moduleTitle: string,
  layouts: readonly DemoSectionLayout[],
  cursor: DemoCursor,
): ProgressDescription | null {
  const safe = clampCursorToLayouts(cursor, layouts);
  const section = layouts[safe.sectionIndex];
  if (!section) return null;
  const frames = section.pages.length;
  return {
    module: moduleTitle,
    section: section.title,
    frame: safe.pageIndex + 1,
    frames,
    label: `${moduleTitle} • ${section.title} • Quadro ${safe.pageIndex + 1} de ${frames}`,
  };
}

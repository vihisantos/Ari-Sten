import type { DemoCursor } from './assessment-flow';
import type { DrawStroke } from './visuospatial-drawing';

/** Desenhos em memória, indexados pelo id do exercício da demo. */
export type DemoDrawings = Record<string, readonly DrawStroke[]>;

export const firstDemoCursor: DemoCursor = { moduleIndex: 0, sectionIndex: 0, pageIndex: 0 };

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

/**
 * Geometria e lógica de traço livre dos dois primeiros itens visuoespaciais.
 *
 * As posições vêm dos SVGs do Figma. Cada ponto informado pelo toque/caneta é
 * guardado cru: não há arredondamento, interpolação, suavização, ajuste a uma
 * grade ou reconstrução do desenho. Se o risco sair torto, ele fica torto.
 */
export interface DrawPoint {
  x: number;
  y: number;
}

export interface DrawStroke {
  points: DrawPoint[];
}

export interface SegmentGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
  angleDegrees: number;
}

/** Começa um novo risco com o primeiro ponto relatado. */
export function startStroke(strokes: readonly DrawStroke[], point: DrawPoint): DrawStroke[] {
  return [...strokes, { points: [point] }];
}

/** Acrescenta, na ordem original, todos os pontos relatados no movimento. */
export function appendPoints(
  strokes: readonly DrawStroke[],
  strokeIndex: number,
  points: readonly DrawPoint[],
): DrawStroke[] {
  if (points.length === 0 || strokeIndex < 0 || strokeIndex >= strokes.length) {
    return strokes as DrawStroke[];
  }
  const next = strokes.slice();
  next[strokeIndex] = { points: [...strokes[strokeIndex].points, ...points] };
  return next;
}

/** Remove somente o último risco; os anteriores permanecem intactos. */
export function removeLastStroke(strokes: readonly DrawStroke[]): DrawStroke[] {
  return strokes.length === 0 ? [] : strokes.slice(0, -1);
}

/**
 * Um segmento liga exatamente duas posições consecutivas relatadas. Isso não é
 * ajuste de curva: é apenas o desenho do movimento entre essas duas amostras.
 */
export function segmentGeometry(
  from: DrawPoint,
  to: DrawPoint,
  thickness: number,
): SegmentGeometry | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length < 0.5) return null;
  return {
    left: (from.x + to.x) / 2 - length / 2,
    top: (from.y + to.y) / 2 - thickness / 2,
    width: length,
    height: thickness,
    angleDegrees: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}

export interface StrokePieces {
  dots: DrawPoint[];
  segments: SegmentGeometry[];
}

/** Um toque isolado vira ponto; movimento vira segmentos crus consecutivos. */
export function strokePieces(stroke: DrawStroke, thickness: number): StrokePieces {
  if (stroke.points.length === 1) return { dots: [stroke.points[0]], segments: [] };
  const dots: DrawPoint[] = [];
  const segments: SegmentGeometry[] = [];
  for (let index = 1; index < stroke.points.length; index += 1) {
    const geometry = segmentGeometry(stroke.points[index - 1], stroke.points[index], thickness);
    if (geometry) segments.push(geometry);
    else dots.push(stroke.points[index]);
  }
  if (stroke.points.length === 0) return { dots, segments };
  if (segments.length === 0 && dots.length === 0) dots.push(stroke.points[0]);
  return { dots, segments };
}

/** Cartão branco do Figma: x 16..374, y 181..757 (390 x 844). */
export const trailCanvas = {
  width: 358,
  height: 576,
  headerHeight: 38,
  circleDiameter: 40,
} as const;

export interface TrailNode {
  id: string;
  kind: 'number' | 'letter';
  x: number;
  y: number;
}

/** Ordem correta 1-A-2-B-3-C-4-D-5-E nas posições exatas do SVG. */
export const trailNodes: readonly TrailNode[] = [
  { id: '1', kind: 'number', x: 133, y: 268 },
  { id: 'A', kind: 'letter', x: 251, y: 75 },
  { id: '2', kind: 'number', x: 302, y: 235 },
  { id: 'B', kind: 'letter', x: 251, y: 261 },
  { id: '3', kind: 'number', x: 283, y: 405 },
  { id: 'C', kind: 'letter', x: 149, y: 518 },
  { id: '4', kind: 'number', x: 172, y: 400 },
  { id: 'D', kind: 'letter', x: 67, y: 404 },
  { id: '5', kind: 'number', x: 77, y: 166 },
  { id: 'E', kind: 'letter', x: 139, y: 79 },
] as const;

/** "Início" e "Fim" também são texto vetorial do SVG original. */
export const trailAnnotations = [
  { id: 'inicio', label: 'Início', x: 122, y: 295 },
  { id: 'fim', label: 'Fim', x: 131, y: 112 },
] as const;

/** Trilha cromática usada nos dois itens. */
export const inkColor = '#152C48';

/** Modelo do cubo no cartão x 30..360, y 352..489 do SVG do celular. */
export const cubeModelCanvas = { width: 330, height: 137 } as const;

export interface ModelLine {
  id: string;
  from: DrawPoint;
  to: DrawPoint;
}

/** Arestas do cubo, em coordenadas relativas ao cartão MODELO. */
export const cubeModelLines: readonly ModelLine[] = [
  { id: 'frente-superior', from: { x: 123, y: 46 }, to: { x: 203, y: 46 } },
  { id: 'frente-direita', from: { x: 203, y: 46 }, to: { x: 203, y: 126 } },
  { id: 'frente-inferior', from: { x: 203, y: 126 }, to: { x: 123, y: 126 } },
  { id: 'frente-esquerda', from: { x: 123, y: 126 }, to: { x: 123, y: 46 } },
  { id: 'costas-superior', from: { x: 147, y: 22 }, to: { x: 227, y: 22 } },
  { id: 'costas-direita', from: { x: 227, y: 22 }, to: { x: 227, y: 102 } },
  { id: 'costas-inferior', from: { x: 227, y: 102 }, to: { x: 147, y: 102 } },
  { id: 'costas-esquerda', from: { x: 147, y: 102 }, to: { x: 147, y: 22 } },
  { id: 'liga-cima-esquerda', from: { x: 123, y: 46 }, to: { x: 147, y: 22 } },
  { id: 'liga-cima-direita', from: { x: 203, y: 46 }, to: { x: 227, y: 22 } },
  { id: 'liga-baixo-direita', from: { x: 203, y: 126 }, to: { x: 227, y: 102 } },
  { id: 'liga-baixo-esquerda', from: { x: 123, y: 126 }, to: { x: 147, y: 102 } },
];

/** Área de desenho x 30..360, y 500..654 do SVG do celular. */
export const cubeDrawingCanvas = { width: 330, height: 154 } as const;

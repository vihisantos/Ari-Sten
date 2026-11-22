import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  appendPoints,
  cubeDrawingCanvas,
  cubeModelLines,
  removeLastStroke,
  segmentGeometry,
  startStroke,
  strokePieces,
  trailAnnotations,
  trailCanvas,
  trailNodes,
} from '../src/demo/visuospatial-drawing.ts';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const freehand = read('src/components/FreehandCanvas.tsx');
const trail = read('src/components/VisuospatialTrail.tsx');
const cube = read('src/components/VisuospatialCube.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const preview = read('src/components/MocaPreview.tsx');

test('raw touch coordinates survive without rounding, snapping or interpolation', () => {
  const first = { x: 12.375, y: 98.125 };
  const moved = [{ x: 43.75, y: 101.5 }, { x: 79.125, y: 156.875 }];
  const strokes = appendPoints(startStroke([], first), 0, moved);
  assert.deepEqual(strokes, [{ points: [first, ...moved] }]);

  const pieces = strokePieces(strokes[0], 3);
  assert.deepEqual(pieces.dots, []);
  assert.equal(pieces.segments.length, 2);
  const length = Math.hypot(31.375, 3.375);
  assert.equal(pieces.segments[0].left, (first.x + moved[0].x) / 2 - length / 2);
  assert.equal(pieces.segments[0].width, length);
  assert.equal(pieces.segments[1].angleDegrees,
    (Math.atan2(moved[1].y - moved[0].y, moved[1].x - moved[0].x) * 180) / Math.PI);
  assert.equal(segmentGeometry(first, first, 3), null);
});

test('undo removes only the last stroke and clear empties the whole surface', () => {
  const a = startStroke([], { x: 1, y: 2 });
  const b = startStroke(a, { x: 5, y: 8 });
  assert.deepEqual(removeLastStroke(b), a);
  assert.deepEqual(removeLastStroke([]), []);
  assert.match(freehand, /setStrokes\(current => removeLastStroke\(current\)\)/);
  assert.match(freehand, /setStrokes\(\[\]\)/);
  assert.match(freehand, /onResponderGrant=\{beginStroke\}/);
  assert.match(freehand, /onResponderMove=\{extendStroke\}/);
  assert.match(freehand, /onStartShouldSetResponderCapture=\{\(\) => true\}/);
  assert.match(freehand, /onMoveShouldSetResponderCapture=\{\(\) => true\}/);
  assert.match(freehand, /onResponderTerminationRequest=\{\(\) => false\}/);
  assert.match(freehand, /onDrawingFocusChange\?\.\(true\)/);
  assert.match(freehand, /onDrawingFocusChange\?\.\(false\)/);
  assert.match(read('src/demo/AppDemo.tsx'), /<ScrollView contentContainerStyle=\{styles\.scroll\} scrollEnabled=\{!drawingActive\}>/);
  assert.doesNotMatch(freehand, /Math\.round|toFixed|snap|suav|interpol/);
});

test('trail uses the exact Figma node positions and sequence', () => {
  assert.deepEqual(trailNodes.map(node => node.id), ['1', 'A', '2', 'B', '3', 'C', '4', 'D', '5', 'E']);
  assert.deepEqual(trailNodes.map(node => [node.x, node.y]), [
    [133, 268], [251, 75], [302, 235], [251, 261], [283, 405],
    [149, 518], [172, 400], [67, 404], [77, 166], [139, 79],
  ]);
  assert.deepEqual(trailAnnotations.map(item => item.label), ['Início', 'Fim']);
  assert.deepEqual([trailCanvas.width, trailCanvas.height], [358, 576]);
  assert.match(trail, /Conecte os círculos/);
  assert.match(trail, /Use a caneta ou o dedo para traçar/);
  assert.match(trail, /ari-sten-mark-original\.png/);
});

test('cube model and drawing surface match the supplied SVG', () => {
  assert.equal(cubeModelLines.length, 12);
  assert.deepEqual(cubeModelLines[0], {
    id: 'frente-superior', from: { x: 123, y: 46 }, to: { x: 203, y: 46 },
  });
  assert.deepEqual(cubeDrawingCanvas, { width: 330, height: 154 });
  assert.match(cube, /Copiar o cubo/);
  assert.match(cube, /Peça ao paciente que reproduza o modelo/);
  assert.match(cube, /MODELO/);
  assert.match(cube, /Concluir desenho/);
  assert.match(cube, /ari-sten-mark-original\.png/);
  assert.doesNotMatch(cube, /calcular|escore|pontuação do paciente/);
});

test('interactive exercises come before the read-only MoCA reference', () => {
  assert.match(assessment, /id: 'moca-trilha', interactive: 'visuospatial-trail'/);
  assert.match(assessment, /id: 'moca-cubo', interactive: 'visuospatial-cube'/);
  assert.match(assessment, /<VisuospatialTrail onDrawingFocusChange=\{onDrawingFocusChange\} \/>/);
  assert.match(assessment, /<VisuospatialCube onDone=\{goNext\} onDrawingFocusChange=\{onDrawingFocusChange\} \/>/);
  assert.ok(assessment.indexOf("'moca-trilha'") < assessment.indexOf('moca:${section.id}'));
  assert.match(preview, /sem resposta, pontuação, diagnóstico ou gravação de dados reais/);
  assert.doesNotMatch(preview, /TextInput|onResponderGrant|VisuospatialTrail|VisuospatialCube/);
});

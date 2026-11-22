import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const app = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/components/AssessmentPreview.tsx', import.meta.url), 'utf8');
const modules = readFileSync(new URL('../src/assessment/module-order.ts', import.meta.url), 'utf8');

test('assessment preview is reachable through main Avaliações screen', () => {
  assert.match(app, /import \{ AssessmentPreview \} from '\.\/src\/components\/AssessmentPreview'/);
  assert.match(app, /if \(screen === 'avaliacoes'\) return <AssessmentPreview scheme=\{scheme\}/);
});

test('preview delegates navigation to existing validated engine', () => {
  assert.match(ui, /firstCursor\(previewProtocol\)/);
  assert.match(ui, /moveCursor\(previewProtocol, cursor, 'previous'\)/);
  assert.match(ui, /moveCursor\(previewProtocol, cursor, 'next'\)/);
  assert.match(ui, /jumpTo\(previewProtocol, id\)/);
  for (const label of ['Anterior', 'Próxima', 'Índice', 'Fechar índice']) assert.ok(ui.includes(label));
});

test('12 source modules, no fabricated assessment questions or clinical writes', () => {
  assert.equal((modules.match(/\{ id: '/g) ?? []).length, 12);
  assert.match(ui, /kind: 'instruction'/);
  assert.match(ui, /SEM DADOS REAIS/);
  assert.match(ui, /Nenhuma resposta clínica pode ser preenchida ou salva nesta tela/);
  assert.doesNotMatch(ui, /createAssessmentSession|saveAssessmentAnswer|createPatient|TextInput|supabase|fetch\(/);
  assert.match(ui, /accessibilityRole="button"/);
  assert.match(ui, /accessibilityState=\{\{ disabled: !next \}\}/);
});

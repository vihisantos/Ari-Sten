import test from 'node:test';
import assert from 'node:assert/strict';
import {
  firstCursor, firstPendingInModule, firstPendingCursor, moduleCompletionState, jumpTo, moduleProgress, moveCursor,
  orderedCursors, overallProgress, resolveStatus, validateProtocol,
} from '../src/assessment/navigation.ts';
import { assessmentModules } from '../src/assessment/module-order.ts';

const protocol = [
  {
    id: 'A',
    title: 'Primeiro módulo',
    items: [
      { id: 'a-note', title: 'Instruções', kind: 'instruction' },
      { id: 'a1', title: 'Pergunta 1', kind: 'question' },
      { id: 'a2', title: 'Teste físico', kind: 'measurement', allowsNotApplicable: true },
    ],
  },
  {
    id: 'B',
    title: 'Segundo módulo',
    items: [
      { id: 'b1', title: 'Pergunta 2', kind: 'question' },
      { id: 'b2', title: 'Desenho', kind: 'drawing' },
    ],
  },
];

test('ordem documental contém 12 módulos sem fabricar perguntas do PDF', () => {
  assert.equal(assessmentModules.length, 12);
  assert.deepEqual(assessmentModules.map(module => module.id), [
    'sociodemografico', 'moca', 'charlson', 'mna', 'whoqol-old', 'sppb',
    'preensao-palmar', 'tug', 'gds', 'lawton', 'silhuetas', 'katz',
  ]);
  assert.equal(assessmentModules[0].pages, '1–2');
});

test('avançar e voltar atravessa limites entre módulos', () => {
  assert.deepEqual(firstCursor(protocol), { moduleId: 'A', itemId: 'a-note' });
  const positions = orderedCursors(protocol);
  assert.equal(positions.length, 5);
  assert.deepEqual(moveCursor(protocol, { moduleId: 'A', itemId: 'a2' }, 'next'), { moduleId: 'B', itemId: 'b1' });
  assert.deepEqual(moveCursor(protocol, { moduleId: 'B', itemId: 'b1' }, 'previous'), { moduleId: 'A', itemId: 'a2' });
  assert.equal(moveCursor(protocol, firstCursor(protocol), 'previous'), null);
  assert.equal(moveCursor(protocol, { moduleId: 'B', itemId: 'b2' }, 'next'), null);
});

test('salto direto para módulo ou item não altera respostas', () => {
  assert.deepEqual(jumpTo(protocol, 'B'), { moduleId: 'B', itemId: 'b1' });
  assert.deepEqual(jumpTo(protocol, 'A', 'a2'), { moduleId: 'A', itemId: 'a2' });
  assert.throws(() => jumpTo(protocol, 'A', 'b2'), /inexistente/);
  assert.throws(() => moveCursor(protocol, { moduleId: 'B', itemId: 'a1' }, 'next'), /não pertence/);
});

test('pular pergunta não conta como respondida; instrução não conta como pergunta', () => {
  const statuses = { a1: 'skipped', a2: 'not_applicable', b1: 'answered' };
  const a = moduleProgress(protocol[0], statuses);
  assert.deepEqual({ total: a.total, answered: a.answered, skipped: a.skipped, notApplicable: a.notApplicable, pending: a.pending, complete: a.complete },
    { total: 2, answered: 0, skipped: 1, notApplicable: 1, pending: 0, complete: false });
  const overall = overallProgress(protocol, statuses);
  assert.equal(overall.total, 4);
  assert.equal(overall.answered, 1);
  assert.equal(overall.skipped, 1);
  assert.equal(overall.notApplicable, 1);
  assert.equal(overall.pending, 1);
  assert.equal(overall.completeModules, 0);
});

test('não aplicável exige permissão; perguntas puladas continuam pendentes na retomada', () => {
  assert.throws(() => resolveStatus(protocol[0].items[1], 'not_applicable'), /não é permitido/);
  assert.equal(resolveStatus(protocol[0].items[0], undefined), 'answered');
  assert.deepEqual(firstPendingInModule(protocol[0], { a1: 'skipped' }), { moduleId: 'A', itemId: 'a1' });
  assert.deepEqual(firstPendingInModule(protocol[0], { a1: 'skipped', a2: 'answered' }), { moduleId: 'A', itemId: 'a1' });
});

test('validação rejeita IDs duplicados e módulos vazios', () => {
  validateProtocol(protocol);
  assert.throws(() => validateProtocol([]), /precisa ter módulos/);
  assert.throws(() => validateProtocol([protocol[0], protocol[0]]), /duplicado/);
  assert.throws(() => validateProtocol([{ id: 'empty', title: 'Vazio', items: [] }]), /sem itens/);
  assert.throws(() => validateProtocol([{ id: 'C', title: 'Terceiro', items: [protocol[0].items[1], protocol[0].items[1]] }]), /duplicado/);
});


test('retomada global escolhe a primeira pendência e trata perguntas puladas como pendentes', () => {
  const statuses = { 'a1': 'answered', 'a2': 'skipped', 'b1': 'answered', 'b2': 'answered' };
  assert.deepEqual(firstPendingCursor(protocol, statuses), { moduleId: 'A', itemId: 'a2' });
  assert.equal(moduleCompletionState(protocol[0], statuses), 'in_progress');
  assert.equal(moduleCompletionState(protocol[1], statuses), 'completed');
  assert.equal(moduleCompletionState(protocol[0], { a1: 'skipped' }), 'in_progress');
  assert.equal(moduleCompletionState(protocol[0], {}), 'not_started');
  assert.equal(firstPendingCursor(protocol, { a1: 'answered', a2: 'not_applicable', b1: 'answered', b2: 'answered' }), null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/assessment/sppb.ts');
const ui = read('src/components/SppbPreview.tsx');
const nav = read('src/components/AssessmentPreview.tsx');
const match = source.match(/export const sppbPages: readonly SppbPage\[\] = (\[[\s\S]*?\]);/);
assert.ok(match, 'source pages are a complete serialized catalog');
const pages = JSON.parse(match[1]);

test('SPPB preserves four original pages and consecutive PDF references', () => {
  assert.deepEqual(pages.map(p => p.printedPage), [51, 52, 53, 54]);
  assert.deepEqual(pages.map(p => p.pdfPage), [9, 10, 11, 12]);
  assert.equal(new Set(pages.map(p => p.id)).size, 4);
  assert.ok(pages.every(p => p.sourceMarkdown.length > 900));
});
test('source keeps original balance, gait and chair protocols', () => {
  const all = pages.map(p => p.sourceMarkdown).join('\n');
  for (const part of [
    'Teste de Equilíbrio', 'A. Posição em pé, com os pés juntos',
    'B. Posição em pé, com um pé parcialmente à frente',
    'C. Posição em pé, com um pé à frente',
    'Teste de Velocidade de Marcha (3 ou 4 metros)',
    'Pontuação para a caminhada de 3 metros',
    'Pontuação para a caminhada de 4 metros',
    'Teste de Levantar da cadeira (uma vez)',
    'Levantar da cadeira repetidas vezes',
    'Motivos para testes não realizados ou falha',
    '3,62 s', '4,82 s', '8,70 s',
    'pare o cronômetro',
  ]) {
    assert.ok(all.toLowerCase().includes(part.toLowerCase()), 'missing source phrase: ' + part);
  }
  assert.match(all, /sinal de desigualdade não é identificável com segurança/);
  assert.match(all, /parecem contradizer o procedimento descrito/);
  assert.match(source, /clinicalScoringEnabled: false/);
  assert.match(source, /verifiedAgainstFacsimile: false/);
});
test('all four scanned original pages are bundled offline', () => {
  for (const page of [51, 52, 53, 54]) {
    const image = read('src/assessment/sppb-original-' + page + '.ts');
    const m = image.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
    assert.ok(m, 'missing original JPEG page ' + page);
    const bytes = Buffer.from(m[1], 'base64');
    assert.ok(bytes.length > 150_000);
    assert.deepEqual([...bytes.subarray(0, 2)], [0xff, 0xd8]);
    assert.deepEqual([...bytes.subarray(-2)], [0xff, 0xd9]);
  }
  assert.match(ui, /source=\{\{ uri: originalPageImages\[page.printedPage\] \}\}/);
});
test('SPPB index remains read only with explicit warnings for source ambiguities', () => {
  assert.match(nav, /sppbPages.map\(page/);
  assert.match(nav, /<SppbPreview scheme=\{scheme\} itemId=\{cursor.itemId\}/);
  assert.match(nav, /jumpTo\(previewProtocol, 'sppb', page.id\)/);
  assert.match(ui, /sinais de desigualdade não identificáveis/);
  assert.match(ui, /instruções impressas para levantar da cadeira uma vez são contraditórias/);
  assert.doesNotMatch(ui, /TextInput|TouchableOpacity|saveAssessmentAnswer|createPatient|supabase|fetch\(|setInterval|calculateScore/);
});

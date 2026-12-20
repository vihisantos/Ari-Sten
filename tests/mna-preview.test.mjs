import test from 'node:test';\nimport { scoreMnaBmi, scoreMnaScreening, classifyMnaScreening, shouldOfferMnaGlobalAssessment } from '../src/assessment/mna.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/assessment/mna.ts');
const figure = read('src/assessment/mna-original-page.ts');
const ui = read('src/components/MnaPreview.tsx');
const nav = read('src/components/AssessmentPreview.tsx');

test('MNA® has all original questions A–R, screening A–F and global G–R', () => {
  for (const letter of 'ABCDEFGHIJKLMNOPQR') {
    assert.match(source, new RegExp("id: 'mna-" + letter.toLowerCase() + "'"));
  }
  assert.equal((source.match(/id: 'mna-[a-r]'/g) ?? []).length, 18);
  assert.match(source, /section: 'Triagem'/);
  assert.match(source, /section: 'Avaliação global'/);
  assert.match(source, /Pontuação: 0,0 = nenhuma ou uma resposta/);
  assert.match(source, /menos de três copos/);
  assert.match(source, /21 ≤ PB ≤ 22/);
  assert.match(source, /clinicalScoringEnabled: false/);
});
test('original reference thresholds and values are preserved without scoring', () => {
  for (const part of ['12–14 pontos', '8–11 pontos', '0–7 pontos', 'de 24 a 30 pontos',
    'de 17 a 23,5 pontos', 'menos de 17 pontos', '0,5', '1,0', '2,0',
    'máximo de 14 pontos', 'máximo 16 pontos', 'máximo 30 pontos']) {
    assert.ok(source.includes(part), 'missing: ' + part);
  }
  assert.match(source, /verifiedAgainstFacsimile: false/);
});
test('the scanned MNA original page is bundled offline', () => {
  const match = figure.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
  assert.ok(match);
  const bytes = Buffer.from(match[1], 'base64');
  assert.ok(bytes.length > 200_000);
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
  assert.match(ui, /source=\{\{ uri: mnaOriginalPageUri \}\}/);
});
test('MNA is navigable using existing engine, but does not store any clinical answer', () => {
  assert.match(nav, /mnaItems.map\(item/);
  assert.match(nav, /<MnaPreview scheme=\{scheme\} itemId=\{cursor.itemId\}/);
  assert.match(nav, /jumpTo\(previewProtocol, 'mna', item.id\)/);
  assert.match(ui, /não selecione respostas nem utilize para avaliar pacientes reais/);
  assert.doesNotMatch(ui, /TextInput|saveAssessmentAnswer|createPatient|supabase|fetch\(|calculateBMI|calculateScore/);
});


test('MNA triage uses automatic BMI score and the supplied 0–14 classification', () => {
  assert.equal(scoreMnaBmi(60, 180), 1);
  assert.equal(scoreMnaBmi(70, 180), 2);
  assert.equal(scoreMnaBmi(80, 180), 3);
  assert.equal(scoreMnaBmi(50, 180), 0);
  const answers = { appetite: 2, weightLoss: 3, mobility: 2, acuteStress: 2, neuropsychological: 2 };
  assert.equal(scoreMnaScreening(answers, 70, 180), 13);
  assert.equal(classifyMnaScreening(13), 'normal');
  assert.equal(classifyMnaScreening(9), 'risk');
  assert.equal(classifyMnaScreening(7), 'malnourished');
  assert.equal(shouldOfferMnaGlobalAssessment(11), true);
  assert.equal(shouldOfferMnaGlobalAssessment(12), false);
});

test('MNA rejects missing anthropometry and out-of-range screening scores', () => {
  assert.throws(() => scoreMnaBmi(0, 170));
  assert.throws(() => classifyMnaScreening(15));
  assert.throws(() => shouldOfferMnaGlobalAssessment(-1));
});

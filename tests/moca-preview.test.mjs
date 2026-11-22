import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const catalog = read('src/assessment/moca.ts');
const image = read('src/assessment/moca-original-figure.ts');
const preview = read('src/components/MocaPreview.tsx');
const assessment = read('src/components/AssessmentPreview.tsx');

test('MoCA source catalog enumerates eight sections from pages 45 and 46', () => {
  const ids = ['moca-visuoespacial', 'moca-nomeacao', 'moca-memoria', 'moca-atencao',
    'moca-linguagem', 'moca-abstracao', 'moca-evocacao', 'moca-orientacao'];
  for (const id of ids) assert.ok(catalog.includes("id: '" + id + "'"));
  assert.equal((catalog.match(/id: 'moca-/g) ?? []).length, 8);
  assert.match(catalog, /printedPage: 45/);
  assert.match(catalog, /printedPage: 46/);
  assert.match(catalog, /verifiedAgainstFacsimile: false/);
  assert.match(catalog, /clinicalScoringEnabled: false/);
});
test('original supplied image is embedded offline and displayed in visual sections', () => {
  const match = image.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
  assert.ok(match);
  const bytes = Buffer.from(match[1], 'base64');
  assert.ok(bytes.length > 100_000);
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1], 0xd8);
  assert.equal(bytes.at(-1), 0xd9);
  assert.match(preview, /section.originalFigure/);
  assert.match(preview, /source=\{\{ uri: mocaVisualImageUri \}\}/);
});
test('navigation uses the existing engine and the module is read-only', () => {
  assert.match(assessment, /mocaSections.map\(section/);
  assert.match(assessment, /<MocaPreview scheme=\{scheme\} sectionId=\{cursor.itemId\}/);
  assert.match(assessment, /jumpTo\(previewProtocol, 'moca', section.id\)/);
  assert.match(preview, /sem resposta, pontuação, diagnóstico ou gravação de dados reais/);
  assert.doesNotMatch(preview, /TextInput|saveAssessmentAnswer|createPatient|supabase|fetch\(/);
});

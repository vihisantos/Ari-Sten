import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { demoResearchTerms } from '../src/demo/research-terms.ts';

test('research terms preserve document grouping and all five pages', () => {
  assert.deepEqual(demoResearchTerms.map(term => term.id), ['tcle', 'tale']);
  assert.deepEqual(demoResearchTerms.map(term => term.pages.map(page => page.printedPage)), [[61, 62, 63], [64, 65]]);
  assert.deepEqual(demoResearchTerms.flatMap(term => term.pages.map(page => page.pdfPage)), [19,20,21,22,23]);
  for (const page of demoResearchTerms.flatMap(term => term.pages)) {
    assert.ok(page.text.length > 300);
    assert.doesNotMatch(page.text, /<details>|!\[/);
  }
});
test('document preview does not replace fictional confirmations or collect personal data', () => {
  const ui = readFileSync(new URL('../src/demo/DemoTerms.tsx', import.meta.url), 'utf8');
  assert.match(ui, /demoResearchTerms\.map/);
  assert.match(ui, /term\.pages\.map/);
  assert.match(ui, /Confira os documentos de referência e confirme a leitura/);
  assert.match(ui, /canFinishTerms\(confirmations\)/);
  assert.doesNotMatch(ui, /TextInput|SecureStore|AsyncStorage|saveConsent/);
});

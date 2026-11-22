import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { sociodemographicQuestions, sociodemographicSource, sociodemographicSupportingFields } from '../src/assessment/sociodemographic.ts';
import { assessmentModules } from '../src/assessment/module-order.ts';
import { jumpTo, moveCursor, orderedCursors } from '../src/assessment/navigation.ts';

const screen = readFileSync(new URL('../src/components/AssessmentPreview.tsx', import.meta.url), 'utf8');

test('source catalog contains all 27 uniquely identified, ordered questions', () => {
  assert.equal(sociodemographicQuestions.length, 27);
  assert.deepEqual(sociodemographicQuestions.map(q => q.number), Array.from({length:27},(_,i)=>i+1));
  assert.equal(new Set(sociodemographicQuestions.map(q => q.id)).size, 27);
  assert.deepEqual(sociodemographicQuestions.map(q => q.page).filter((page,i) => i === 0 || page !== sociodemographicQuestions[i-1].page),[1,2]);
  assert.equal(sociodemographicQuestions.find(q=>q.number===16)?.page,1);
  assert.equal(sociodemographicQuestions.find(q=>q.number===17)?.page,2);
  assert.ok(sociodemographicQuestions.every(q => q.sourceText.trim().length > 0));
  assert.equal(sociodemographicSource.verifiedAgainstImages, false);
  assert.equal(sociodemographicSource.driveFileId, '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv');
});

test('source keeps reported alternatives, multi-mark indications, and original wording', () => {
  const byNumber = n => sociodemographicQuestions[n-1].sourceText;
  assert.match(byNumber(2), /☐ Masculino\s+☐ Feminino\s+☐ Outro/);
  assert.match(byNumber(8), /Se sim, quantos\?/);
  assert.match(byNumber(18), /pode marcar mais de um/);
  assert.match(byNumber(18), /Hipertensão/);
  assert.match(byNumber(24), /Se sim, qual:/);
  assert.match(byNumber(27), /felicidade/);
  assert.equal(sociodemographicSupportingFields.participantIdentification.length, 4);
  assert.match(sociodemographicSupportingFields.observationHeading, /Observações/);
  assert.match(sociodemographicSupportingFields.ethicalNote, /confidenciais/);
});

test('source questions support forward/back and direct jumps, then pass to next module', () => {
  const modules=assessmentModules.map(module=>({
    id:module.id,title:module.title,
    items:module.id==='sociodemografico'
      ? sociodemographicQuestions.map(q=>({id:q.id,title:q.sourceText,kind:'question'}))
      : [{id:'preview-'+module.id,title:'Somente prévia',kind:'instruction'}],
  }));
  const ordered=orderedCursors(modules);
  assert.equal(ordered.length, 27+11);
  assert.deepEqual(jumpTo(modules,'sociodemografico','socio-q27'),{moduleId:'sociodemografico',itemId:'socio-q27'});
  assert.deepEqual(moveCursor(modules,{moduleId:'sociodemografico',itemId:'socio-q27'},'next'),{moduleId:'moca',itemId:'preview-moca'});
  assert.deepEqual(moveCursor(modules,{moduleId:'moca',itemId:'preview-moca'},'previous'),{moduleId:'sociodemografico',itemId:'socio-q27'});
  assert.match(screen, /sourceQuestion\.sourceText/);
  assert.match(screen, /sociodemographicQuestions\.map\(question/);
  assert.doesNotMatch(screen, /TextInput|saveAssessmentAnswer|createPatient|saveAssessmentCursor|supabase|fetch\(/);
});

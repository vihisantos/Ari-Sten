import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const welcome = read('src/components/WelcomeHero.tsx');
const app = read('App.tsx');
const demoEntry = read('AppExpoGo.tsx');
const demo = read('src/demo/AppDemo.tsx');

test('welcome retains original brand and uses non-blocking native animation', () => {
  assert.match(welcome, /ari-sten-mark-original\.png/);
  assert.match(welcome, /Animated\.parallel/);
  assert.match(welcome, /useNativeDriver: true/);
  assert.match(welcome, /sequence\.stop\(\)/);
  assert.match(welcome, /onPress=\{onStart\}/);
  assert.doesNotMatch(welcome, /setTimeout|fetch\(|supabase|patient_id/);
});
test('both app entrances use shared welcome hero', () => {
  assert.match(app, /<WelcomeHero scheme=\{scheme\} onStart=\{\(\) => setScreen\('avaliacoes'\)\}/);
  assert.match(demoEntry, /<AppDemo \/>/);
  assert.match(demo, /<WelcomeHero scheme=\{scheme\} demo onStart=\{\(\) => setScreen\('avaliacoes'\)\}/);
  assert.match(welcome, /Sem dados clínicos/);
});

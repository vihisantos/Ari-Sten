import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const source = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const entry = source('index.js');
const app = source('AppExpoGo.tsx');
const demo = source('src/demo/AppDemo.tsx');
const demoData = source('src/demo/data.ts');
const config = source('app.config.js');

test('entrypoint requires explicit opt-in for standalone demo', () => {
  assert.match(entry, /EXPO_PUBLIC_ARI_DEMO === '1'/);
  assert.match(entry, /require\('\.\/AppExpoGo'\)/);
  assert.match(entry, /require\('\.\/App'\)/);
  assert.match(app, /<AppDemo \/>/);
  assert.match(demo, /DemoAssessment/);
  assert.doesNotMatch(app, /Não use dados reais de pacientes|MODO DEMONSTRAÇÃO|DADOS FICTÍCIOS/);
  assert.doesNotMatch(demoData, /Não informe dados reais de pacientes|MODO DEMONSTRAÇÃO|DADOS FICTÍCIOS/);
  for (const sourceText of [app, demo, demoData]) {
    assert.doesNotMatch(sourceText, /PatientsScreen|ProfessorProfileScreen|src\/db\/patients|createPatient|supabase/);
  }
});
test('Expo Go strips native plugin only in demo configuration', () => {
  assert.match(config, /EXPO_PUBLIC_ARI_DEMO === '1'/);
  assert.match(config, /plugins: \[\]/);
  // EAS projectId is shared by the demo; its slug must not be overridden.
  assert.doesNotMatch(config, /slug:\s*'ari-sten-demo'/);
  assert.match(config, /package: 'com.vihisantos.aristen.demo'/);
  assert.match(config, /: original/);
  assert.match(source('app.json'), /useSQLCipher/);
});
test('instructions include reproducible PowerShell Expo Go start', () => {
  const doc = source('docs/EXPO_GO_IPHONE_DEMO.md');
  assert.match(doc, /npx expo start --go --tunnel --clear/);
  assert.match(doc, /npm ci/);
  assert.match(doc, /Ctrl\+C/);
});

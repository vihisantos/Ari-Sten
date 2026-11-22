import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const entry = read('index.js');
const demoEntry = read('AppExpoGo.tsx');
const demo = read('src/demo/AppDemo.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const data = read('src/demo/data.ts');
const modules = read('src/assessment/module-order.ts');
const preview = read('src/components/AssessmentPreview.tsx');
const config = read('app.config.js');
const clinical = read('App.tsx');

test('demo entrypoint remains an independent EXPO_PUBLIC_ARI_DEMO opt-in', () => {
  assert.match(entry, /EXPO_PUBLIC_ARI_DEMO === '1'/);
  assert.match(entry, /require\('\.\/AppExpoGo'\)/);
  assert.match(entry, /require\('\.\/App'\)/);
  assert.match(demoEntry, /<AppDemo \/>/);
  assert.doesNotMatch(demoEntry, /registerRootComponent|expo-router/);
});

test('demo mounts no clinical repository, database or external service', () => {
  const forbidden = /PatientsScreen|ProfessorProfileScreen|src\/db\/patients|getDatabase|openDatabaseAsync|ari-sten\.db|useSQLCipher|sqlcipher|supabase|fetch\(|axios|AsyncStorage|SecureStore|createPatient|saveAssessmentAnswer|PRAGMA key/;
  for (const sourceText of [demoEntry, demo, assessment, data]) {
    assert.doesNotMatch(sourceText, forbidden);
  }
  assert.match(config, /plugins: \[\]/);
  assert.match(read('app.json'), /useSQLCipher/);
});

test('demo shell exposes all five destinations on phone and tablet', () => {
  for (const label of ['Início', 'Pacientes', 'Avaliações', 'Histórico', 'Configurações']) {
    assert.ok(demo.includes(label), 'Missing demo destination: ' + label);
  }
  assert.match(demo, /useWindowDimensions/);
  assert.match(demo, /width >= 800/);
  assert.match(demo, /styles\.sidebar/);
  assert.match(demo, /styles\.bottomNav/);
  assert.match(demo, /<NavButton key=\{item\.id\} \{\.\.\.item\}/);
  assert.match(demo, /<Content screen=\{screen\}/);
  assert.match(demo, /setScreen/);
});

test('demo mode is visibly announced on every layout', () => {
  assert.match(demo, /MODO DEMONSTRAÇÃO/);
  assert.match(demo, /DADOS FICTÍCIOS/);
  assert.match(demo, /demoBanner/);
  assert.match(demo, /demoSidebarBadge/);
  assert.match(demo, /Nenhum registro clínico real/);
});

test('patients and history are fictional local constants', () => {
  assert.match(data, /demoPatients: DemoPatient\[\]/);
  assert.match(data, /demoHistory: DemoHistoryEntry\[\]/);
  assert.match(data, /Paciente Fictício 01/);
  assert.match(data, /Data ilustrativa/);
  assert.doesNotMatch(data, /new Date|Date\.now|Math\.random/);
  assert.doesNotMatch(data, /CPF|telefone|email@/i);
});

test('demo supports light and dark themes', () => {
  assert.match(demo, /useColorScheme/);
  assert.match(demo, /setOverride/);
  assert.match(demo, /getThemeColors\(scheme\)/);
  assert.match(demo, /Alternar para tema/);
  assert.match(demo, /StatusBar barStyle="light-content"/);
});

test('demo reuses shared previews and preserves the 12-module staging', () => {
  assert.match(demo, /import \{ DemoAssessment \} from '\.\/DemoAssessment'/);
  assert.match(demo, /import \{ WelcomeHero \} from '\.\.\/components\/WelcomeHero'/);
  assert.match(preview, /assessmentModules\.map/);
  const ids = [...modules.matchAll(/\{ id: '([a-z-]+)', title:/g)].map(match => match[1]);
  assert.equal(ids.length, 12);
  assert.ok(ids.includes('sociodemografico'));
  assert.ok(ids.includes('sppb'));
  assert.ok(ids.includes('katz'));
  assert.match(demo, /12 MÓDULOS/);
  assert.doesNotMatch(demo, /calcScore|computeScore|calcular escore/);
});

test('clinical shell is not modified by the demo navigation', () => {
  assert.match(clinical, /<PatientsScreen scheme=\{scheme\}/);
  assert.match(clinical, /<ProfessorProfileScreen scheme=\{scheme\}/);
  assert.match(clinical, /useState<Screen>\('inicio'\)/);
  assert.doesNotMatch(clinical, /AppDemo|src\/demo/);
});

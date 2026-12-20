import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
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
  for (const label of ['Início', 'Pacientes', 'Avaliações', 'Histórico', 'Ajustes']) {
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

test('phone navbar is a floating Figma-style pill with permanent labels', () => {
  assert.match(demo, /from '@expo\/vector-icons\/Ionicons'/);
  assert.match(demo, /Ionicons/);
  assert.doesNotMatch(demo, /[\p{Extended_Pictographic}]/u);
  assert.match(demo, /SafeAreaProvider/);
  assert.match(demo, /useSafeAreaInsets/);
  assert.match(demo, /borderRadius: 999/);
  assert.match(demo, /'#F0F0F0'/);
  assert.match(demo, /'#DBDBDB'/);
  assert.match(demo, /shadowOpacity: 0\.25/);
  assert.match(demo, /shadowRadius: 2/);
  assert.match(demo, /navIconHalo/);
  assert.match(demo, /numberOfLines=\{1\}/);
  assert.match(demo, /adjustsFontSizeToFit/);
  assert.match(demo, /minHeight: 56/);
  assert.match(demo, /accessibilityRole="tab"/);
  assert.match(demo, /<DemoNavItemButton key=\{item\.id\}/);
});

test('screen changes use a short fade without remounting the input tree', () => {
  assert.match(demo, /Animated\.timing\(fade, \{ toValue: 1, duration: 160, useNativeDriver: true \}\)/);
  assert.match(demo, /<Animated\.View style=\{\{ opacity: fade, gap: wide \? 22 : 18 \}\} onLayout=\{handleContentLayout\}>/);
  assert.match(demo, /useEffect\(\(\) => \{[\s\S]*?\}, \[screen, fade\]\)/);
});

test('production-style preview hides demo notices while remaining isolated', () => {
  assert.doesNotMatch(demo, /MODO DEMONSTRAÇÃO|DADOS FICTÍCIOS|demoBanner|demoSidebarBadge|Nenhum registro clínico real/);
  assert.match(demo, /useState<DemoPatientRecord\[\]>\(\[\]\)/);
  assert.match(demo, /useState<DemoHistoryEntry\[\]>\(\[\]\)/);
  assert.doesNotMatch(demo, /AsyncStorage|SecureStore|expo-sqlite|localStorage|sessionStorage|indexedDB|fetch\s*\(/);\n  assert.match(demo, /disponível durante esta sessão/);
});

test('patients and history start empty and are built only in this session', () => {
  assert.doesNotMatch(data, /demoPatients|Paciente Fictício|Data ilustrativa/);
  assert.match(data, /export interface DemoPatientRecord/);
  assert.match(data, /export interface DemoHistoryEntry/);
  assert.doesNotMatch(data, /Não informe dados reais de pacientes/);
  assert.doesNotMatch(data, /new Date|Date\.now|Math\.random/);
  assert.doesNotMatch(data, /CPF|telefone|email@/i);
  assert.match(demo, /useState<DemoPatientRecord\[\]>\(\[\]\)/);
  assert.match(demo, /useState<DemoHistoryEntry\[\]>\(\[\]\)/);
});

test('patients tab starts empty with a prominent new patient action', () => {
  assert.match(demo, /accessibilityLabel="Novo paciente"/);
  assert.match(demo, />Novo paciente</);
  assert.match(demo, /Nenhum paciente cadastrado/);
  assert.match(demo, /onPress=\{onNewPatient\}/);
  assert.doesNotMatch(demo, /Lista ilustrativa de pacientes fictícios/);
  assert.doesNotMatch(demo, /NENHUM DADO É GRAVADO|MODO DEMONSTRAÇÃO|DADOS FICTÍCIOS/);
});

test('finishing registration creates a local patient and starts the remaining assessment', () => {
  assert.match(demo, /function finishRegistration\(finishedAnswers: DemoAnswers\)/);
  assert.match(demo, /patientNameFromAnswers\(finishedAnswers\)/);
  assert.match(demo, /patientInitialsFromName\(name\)/);
  assert.match(demo, /nextPatientId\(patients\.length\)/);
  assert.match(demo, /setPatients\(current => \[\.\.\.current, record\]\)/);
  assert.match(demo, /setCurrentPatient\(record\)/);
  assert.match(demo, /Cadastro concluído/);
  assert.match(demo, /Escolha o primeiro módulo/);
  assert.match(demo, /setScreen\('escolher-modulo'\)/);
  assert.match(demo, /onFinishRegistration=\{finishRegistration\}/);
  assert.match(demo, /onNewPatient=\{openNewPatient\}/);
  assert.match(demo, /onCancelRegistration=\{cancelRegistration\}/);
  assert.match(demo, /isAssessmentStage\(screen\) \? 'avaliacoes' : screen/);
});

test('demo supports light and dark themes', () => {
  assert.match(demo, /useColorScheme/);
  assert.match(demo, /setOverride/);
  assert.match(demo, /getThemeColors\(scheme\)/);
  assert.match(demo, /Alternar para tema/);
  assert.match(demo, /StatusBar barStyle="light-content"/);
});

test('mobile header has theme toggle and generic profile bubble opposite the logo', () => {
  assert.match(demo, /demoAvatar = require\('\.\.\/\.\.\/assets\/branding\/demo-avatar\.png'\)/);
  assert.ok(statSync(new URL('../assets/branding/demo-avatar.png', import.meta.url)).size > 0);
  assert.match(demo, /topbarActions/);
  assert.match(demo, /marginLeft: 'auto'/);
  assert.match(demo, /themeToggle/);
  assert.match(demo, /profileAvatar/);
  assert.match(demo, /name=\{scheme === 'dark' \? 'sunny' : 'moon'\}/);
  assert.match(demo, /Ativar tema claro/);
  assert.match(demo, /Ativar tema escuro/);
  assert.match(demo, /Foto de perfil genérica do professor/);
  assert.match(demo, /Abrir perfil do professor/);
  assert.match(demo, /onPress=\{openProfile\}/);
});

test('profile bubble opens a fictional profile screen with a back action', () => {
  assert.match(demo, /screen === 'perfil'/);
  assert.match(demo, /profileReturnScreen\(screen\)/);
  assert.match(demo, /setScreen\('perfil'\)/);
  assert.match(demo, /onBack=\{\(\) => setScreen\(profileReturn\)\}/);
  assert.match(demo, /accessibilityLabel="Voltar"/);
  assert.match(demo, /name="arrow-back"/);
  assert.match(demo, /<Text style=\{styles\.heading\}>Professor responsável<\/Text>/);
  assert.match(demo, /<Text style=\{styles\.stageChip\}>FISIOTERAPEUTA<\/Text>/);
});

test('demo reuses shared previews and preserves the 12-module staging', () => {
  assert.match(demo, /import \{ DemoAssessment, buildSections \} from '\.\/DemoAssessment'/);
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

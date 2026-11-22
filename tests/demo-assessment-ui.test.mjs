import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const shell = read('src/demo/AppDemo.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const data = read('src/demo/data.ts');
const config = read('app.config.js');
const clinicalConfig = read('app.json');

test('assessment uses native inputs instead of read-only transcriptions', () => {
  assert.match(assessment, /import \{[\s\S]*TextInput[\s\S]*\} from 'react-native'/);
  assert.match(assessment, /<TextInput/);
  assert.match(assessment, /onChangeText=\{text => updateAnswer\(field\.id, text\)\}/);
  assert.match(assessment, /keyboardType=\{field\.keyboard\}/);
  assert.match(assessment, /accessibilityLabel=\{field\.label\}/);
  assert.match(assessment, /accessibilityRole=\{field\.kind === 'radio' \? 'radio' : 'checkbox'\}/);
  assert.match(assessment, /accessibilityState=\{\{ selected \}\}/);
  assert.match(assessment, /placeholderTextColor=\{theme\.textSecondary\}/);
});

test('questions and choices are read from the original catalogs without rewriting', () => {
  for (const [catalog, symbol] of [
    ['sociodemographic', 'sociodemographicQuestions'],
    ['moca', 'mocaSections'],
    ['charlson', 'charlsonSections'],
    ['mna', 'mnaItems'],
    ['whoqol-old', 'whoqolOldQuestions'],
    ['sppb', 'sppbPages'],
  ]) {
    assert.match(assessment, new RegExp(`from '\\.\\.\\/assessment\\/${catalog}'`), 'Missing catalog: ' + catalog);
    assert.ok(assessment.includes(symbol), 'Missing catalog symbol: ' + symbol);
  }
  assert.match(assessment, /for \(const question of sociodemographicQuestions\)/);
  assert.match(assessment, /label: question\.sourceText/);
  assert.match(assessment, /mnaItems\.filter\(item => item\.section === name\)/);
  assert.match(assessment, /label: `\$\{item\.letter\}\. \$\{item\.prompt\}`/);
  assert.match(assessment, /options: item\.options\.map\(option => option\.text\)/);
  assert.match(assessment, /label: `Q\.\$\{question\.number\} \$\{question\.question\}`/);
  assert.match(assessment, /options: question\.options/);
  assert.match(assessment, /charlsonAgeGroups\.map\(group => group\.label\)/);
  assert.match(assessment, /charlsonConditions\.map\(condition => condition\.label\)/);
  assert.doesNotMatch(assessment, /\.sort\(|\.reverse\(/);
});

test('sections keep document order and expose header progress', () => {
  assert.match(assessment, /groups\.get\(question\.section\)/);
  assert.match(assessment, /\[\.\.\.groups\.entries\(\)\]\.map/);
  assert.match(assessment, /mocaSections\.map\(section =>/);
  assert.match(assessment, /\[49, 50\]\.map\(page =>/);
  assert.match(assessment, /sppbPages\.map\(page =>/);
  assert.match(assessment, /styles\.progressTrack/);
  assert.match(assessment, /accessibilityLabel=\{`Progresso \$\{Math\.round\(progress\)\} por cento`\}/);
  assert.match(assessment, /Seção \{sectionIndex \+ 1\} de \{sections\.length\}/);
  assert.match(assessment, /scroll horizontal|horizontal showsHorizontalScrollIndicator=\{false\}/);
});

test('footer navigation uses Voltar and Continuar with disabled boundaries', () => {
  assert.match(assessment, />Voltar</);
  assert.match(assessment, />Continuar</);
  assert.match(assessment, /disabled=\{atStart\}/);
  assert.match(assessment, /disabled=\{atEnd\}/);
  assert.match(assessment, /function goNext\(\)/);
  assert.match(assessment, /function goBack\(\)/);
  assert.match(assessment, /setSectionIndex\(sectionIndex \+ 1\)/);
  assert.match(assessment, /setModuleIndex\(moduleIndex \+ 1\)/);
  assert.match(assessment, /const previous = buildSections\(assessmentModules\[moduleIndex - 1\]\.id\)/);
});

test('section index is available on demand through an accessible modal', () => {
  assert.match(assessment, /import \{[\s\S]*Modal[\s\S]*\} from 'react-native'/);
  assert.match(assessment, /<Modal visible=\{indexOpen\}/);
  assert.match(assessment, /onPress=\{\(\) => setIndexOpen\(true\)\}/);
  assert.match(assessment, /<Text style=\{styles\.indexButtonText\}>Seções<\/Text>/);
  assert.match(assessment, /Índice de seções/);
  assert.match(assessment, /goTo\(modulePosition, sectionPosition\)/);
  assert.match(assessment, /setIndexOpen\(false\)/);
  assert.match(assessment, /Fechar índice/);
  assert.doesNotMatch(assessment, /assessmentModules\.map\([\s\S]*<Text style=\{styles\.fieldLabel\}/);
});

test('fictional answers survive section changes without persistence', () => {
  assert.match(data, /export type DemoAnswers = Record<string, DemoAnswerValue>/);
  assert.match(shell, /useState<DemoAnswers>\(\{\}\)/);
  assert.match(shell, /<DemoAssessment scheme=\{scheme\} answers=\{answers\} onAnswersChange=\{setAnswers\} \/>/);
  assert.match(assessment, /onAnswersChange\(\{ \.\.\.answers, \[id\]: value \}\)/);
  assert.match(assessment, /const current = answers\[field\.id\]/);
  assert.match(assessment, /Nada é salvo; não informe dados reais/);
  assert.doesNotMatch(shell, /AsyncStorage|SecureStore|expo-sqlite/);
  assert.doesNotMatch(assessment, /AsyncStorage|SecureStore|expo-sqlite|localStorage/);
});

test('no clinical score, interpretation or validation is invented', () => {
  assert.doesNotMatch(assessment, /calcScore|computeScore|calcular escore|clinicalScoringEnabled|\.points|\.weight/);
  assert.doesNotMatch(assessment, /diagnóstico|diagnostico/);
  assert.match(assessment, /Nenhuma pontuação ou interpretação clínica foi calculada/);
  assert.match(assessment, /Nenhuma pontuação é calculada/);
  assert.match(assessment, /Nenhum escore é calculado/);
  assert.match(assessment, /Nenhuma resposta é solicitada/);
});

test('unimplemented modules are clearly marked as under development', () => {
  for (const id of ['preensao-palmar', 'tug', 'gds', 'lawton', 'katz']) {
    assert.ok(assessment.includes(`'${id}'`), 'Missing development module: ' + id);
  }
  assert.match(assessment, /Módulo em desenvolvimento/);
  assert.match(assessment, /Em desenvolvimento/);
  assert.match(shell, /12 MÓDULOS • FORMULÁRIOS INTERATIVOS/);
});

test('interactive demo stays isolated from clinical code and native plugins', () => {
  const forbidden = /PatientsScreen|ProfessorProfileScreen|src\/db\/patients|getDatabase|openDatabaseAsync|ari-sten\.db|useSQLCipher|sqlcipher|supabase|fetch\(|axios|AsyncStorage|SecureStore|createPatient|saveAssessmentAnswer|PRAGMA key|expo-router|registerRootComponent/;
  for (const sourceText of [shell, assessment, data]) {
    assert.doesNotMatch(sourceText, forbidden);
  }
  assert.match(config, /plugins: \[\]/);
  assert.match(clinicalConfig, /useSQLCipher/);
});

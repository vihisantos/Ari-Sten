import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { revealedFields } from '../src/demo/assessment-flow.ts';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const shell = read('src/demo/AppDemo.tsx');
const assessment = read('src/demo/DemoAssessment.tsx');
const flow = read('src/demo/assessment-flow.ts');
const data = read('src/demo/data.ts');
const presentation = read('src/demo/question-presentation.ts');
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
    ['moca', 'mocaSections'],
    ['charlson', 'charlsonSections'],
    ['mna', 'mnaItems'],
    ['whoqol-old', 'whoqolOldQuestions'],
    ['sppb', 'sppbPages'],
  ]) {
    assert.match(assessment, new RegExp(`from '\\.\\.\\/assessment\\/${catalog}'`), 'Missing catalog: ' + catalog);
    assert.ok(assessment.includes(symbol), 'Missing catalog symbol: ' + symbol);
  }
  assert.match(presentation, /from '\.\.\/assessment\/sociodemographic'/);
  assert.match(presentation, /sociodemographicQuestions/);
  assert.match(assessment, /sociodemographicPresentation/);
  assert.match(assessment, /mnaItems\.filter\(item => item\.section === name\)/);
  assert.match(assessment, /label: `\$\{item\.letter\}\. \$\{item\.prompt\}`/);
  assert.match(assessment, /options: item\.options\.map\(option => option\.text\)/);
  assert.match(assessment, /label: `Q\.\$\{question\.number\} \$\{question\.question\}`/);
  assert.match(assessment, /options: question\.options/);
  assert.match(assessment, /reference: 'charlson'/);
  assert.match(assessment, /ageFromBirthDate\(answers\['socio-q04'\]\)/);
  assert.doesNotMatch(assessment, /charlsonAgeGroups\.map|charlsonConditions\.map/);
  assert.doesNotMatch(assessment, /\.sort\(|\.reverse\(/);
});

test('sections keep document order and expose header progress', () => {
  assert.match(assessment, /sociodemographicPresentation\.slice\(0, 7\)/);
  assert.match(assessment, /sociodemographicPresentation\.slice\(7, 12\)/);
  assert.match(assessment, /mocaSections\.map\(section =>/);
  assert.match(assessment, /\[49, 50\]\.map\(page =>/);
  assert.match(assessment, /sppbPages\.map\(page =>/);
  assert.match(assessment, /styles\.progressTrack/);
  assert.match(assessment, /accessibilityLabel=\{`Progresso \$\{Math\.round\(progress\)\} por cento`\}/);
  assert.match(assessment, /Seção \{sectionIndex \+ 1\} de \{sections\.length\}/);
  assert.match(assessment, /scroll horizontal|horizontal showsHorizontalScrollIndicator=\{false\}/);
});

test('shell component identities and styles stay stable while answers change', () => {
  assert.match(shell, /^function NavButton\(/m);
  assert.match(shell, /^function QuickLink\(/m);
  assert.match(shell, /^function Content\(/m);
  assert.doesNotMatch(shell, /function AppDemo\(\)[\s\S]*function (NavButton|QuickLink|Content)\(/);
  assert.match(shell, /makeStyles\(theme, scheme, wide, compact, bottomInset\)/);
  assert.match(shell, /\[theme, scheme, wide, compact, bottomInset\]/);
  assert.match(shell, /<Content screen=\{screen\}/);
  assert.match(assessment, /const styles = useMemo\(\(\) => makeStyles\(theme\), \[theme\]\)/);
  assert.match(assessment, /const layouts = useMemo\(\(\) => buildLayout\(sections, budget\), \[sections, budget\]\)/);
  assert.match(assessment, /key=\{field\.id\}/);
});

test('long sections are split into adaptive frames rendered one frame at a time', () => {
  assert.match(assessment, /useWindowDimensions/);
  assert.match(assessment, /width >= 800 \? 5 : 3/);
  assert.match(assessment, /buildLayout\(sections, budget\)/);
  assert.match(assessment, /pages\.map/);
  assert.match(assessment, /pages\[pageIndex\]\.fields\.map/);
  assert.match(assessment, /Quadro \{pageIndex \+ 1\} de \{pages\.length\}/);
  assert.match(flow, /export function paginateFields\(/);
  assert.match(flow, /export function fieldWeight\(/);
});

test('footer navigation delegates Voltar and Continuar to tested transitions', () => {
  assert.match(assessment, />Voltar</);
  assert.match(assessment, /'Continuar'/);
  assert.match(assessment, /disabled=\{atStart\}/);
  assert.match(assessment, /onComplete\?\.\(\)/);
  assert.match(assessment, /atEnd \? 'Ver termos' : 'Continuar'/);
  assert.match(assessment, /function goNext\(\)/);
  assert.match(assessment, /function goBack\(\)/);
  assert.match(assessment, /nextCursor\(safeCursor, layouts, moduleCount\)/);
  assert.match(assessment, /previousCursor\(safeCursor, layouts\)/);
  assert.match(assessment, /cursorForSection\(safeCursor, index\)/);
  assert.match(assessment, /cursorForModuleSection\(module, targetSection\)/);
  assert.match(flow, /export function nextCursor\(/);
  assert.match(flow, /export function previousCursor\(/);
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
  assert.match(shell, /<DemoAssessment[\s\S]*?scheme=\{scheme\}[\s\S]*?answers=\{answers\}[\s\S]*?onAnswersChange=\{setAnswers\}/);
  assert.match(assessment, /onAnswersChange\(applyAnswer\(answers, id, value\)\)/);
  assert.match(assessment, /onAnswersChange\(toggleChoiceAnswer\(answers, field, option\)\)/);
  assert.match(flow, /export function applyAnswer\(/);
  assert.match(flow, /export function toggleChoiceAnswer\(/);
  assert.doesNotMatch(assessment, /Nada é salvo; não informe dados reais|DADOS FICTÍCIOS|MODO DEMONSTRAÇÃO/);
  assert.doesNotMatch(shell, /AsyncStorage|SecureStore|expo-sqlite/);
  assert.doesNotMatch(assessment, /AsyncStorage|SecureStore|expo-sqlite|localStorage/);
});

test('no clinical score, interpretation or validation is invented', () => {
  assert.doesNotMatch(assessment, /calcScore|computeScore|calcular escore|clinicalScoringEnabled|\.points|\.weight/);
  assert.doesNotMatch(assessment, /diagnóstico|diagnostico/);
  assert.doesNotMatch(assessment, /Nenhuma pontuação ou interpretação clínica foi calculada/);
  assert.match(assessment, /reference: 'charlson'/);
  assert.match(assessment, /Nenhum escore é calculado/);
  assert.match(assessment, /Nenhuma resposta é solicitada/);
});

test('the five remaining demo modules use the transcribed interactive catalog; unknown modules keep the fallback', () => {
  assert.match(assessment, /remainingDemoSections\[moduleId\]/);
  assert.match(assessment, /if \(remaining\) return remaining/);
  assert.match(assessment, /Módulo em desenvolvimento/);
  assert.match(shell, /12 MÓDULOS • FORMULÁRIOS INTERATIVOS/);
});

test('interactive demo stays isolated from clinical code and native plugins', () => {
  const forbidden = /PatientsScreen|ProfessorProfileScreen|src\/db\/patients|getDatabase|openDatabaseAsync|ari-sten\.db|useSQLCipher|sqlcipher|supabase|fetch\(|axios|AsyncStorage|SecureStore|createPatient|saveAssessmentAnswer|PRAGMA key|expo-router|registerRootComponent/;
  for (const sourceText of [shell, assessment, flow, data]) {
    assert.doesNotMatch(sourceText, forbidden);
  }
  assert.match(config, /plugins: \[\]/);
  assert.match(clinicalConfig, /useSQLCipher/);
});

test('new patient registration reuses the sociodemographic frame flow', () => {
  assert.match(shell, /screen === 'novo-paciente'/);
  assert.match(shell, /mode="cadastro"/);
  assert.match(shell, /onFinish=\{onFinishRegistration\}/);
  assert.match(shell, /onCancel=\{onCancelRegistration\}/);
  assert.match(assessment, /mode = 'avaliacao'/);
  assert.match(assessment, /startModuleIndex = 0/);
  assert.match(assessment, /const registration = mode === 'cadastro'/);
  assert.match(assessment, /const moduleCount = registration \? 1 : assessmentModules\.length/);
  assert.match(assessment, /canFinishPatient\(answers\)/);
  assert.match(assessment, /'Escolher módulo'/);
  assert.match(assessment, /Informe o nome do paciente para continuar\./);
  assert.match(assessment, /accessibilityRole="alert"/);
  assert.match(shell, /setScreen\('escolher-modulo'\)/);
  assert.match(shell, /key=\{`avaliacao-\$\{assessmentKey\}`\}/);
  assert.match(shell, /onComplete=\{onAssessmentComplete\}/);
});

test('diagnoses use distinct clinical icons and an exclusive none option', () => {
  assert.match(presentation, /'Alzheimer ou outro tipo de demência'[\s\S]*?'Depressão'[\s\S]*?'Outro\(s\)'[\s\S]*?'Nenhum'/);
  assert.match(presentation, /'heart-outline',[\s\S]*?'water-outline',[\s\S]*?'pulse-outline',[\s\S]*?'leaf-outline',[\s\S]*?'ribbon-outline',[\s\S]*?'sad-outline'/);
  assert.match(flow, /field\.id === 'socio-q18' \? 'Nenhum' : null/);
});

test('module picker uses square progress cards and does not route back to patient registration', () => {
  const picker = read('src/demo/ModulePicker.tsx');
  assert.match(picker, /aspectRatio: 1/);
  assert.match(picker, /moduleProgress\[choice\.id\]/);
  assert.match(picker, /Progresso dos módulos deste paciente/);
  assert.match(shell, /onBack=\{\(\) => setScreen\('pacientes'\)\}/);
  assert.match(shell, /moduleCursors/);
  assert.match(shell, /answeredProgressForSections\(buildSections\(choice\.id\), answers, drawings\)/);
  assert.match(shell, /const resumeCursor = moduleCursors\[index\] \?\? demoCursorAtModule\(index\)/);
});

test('patient list exposes incomplete modules and resumes the selected module directly', () => {
  assert.match(shell, /Módulos não completos/);
  assert.match(shell, /onPress=\{\(\) => onChooseModule\(choice\.index\)\}/);
  assert.match(shell, /moduleProgress\[choice\.id\]/);
  assert.match(shell, /Continuar módulo/);
});

test('cards have comfortable breathing room on small screens', () => {
  // The scroll gap only separates the banner from the animated content.
  assert.match(shell, /gap: wide \? 28 : 24/);
  assert.match(shell, /<Animated\.View style=\{\{ opacity: fade, gap: wide \? 22 : 18 \}\} onLayout=\{handleContentLayout\}>/);
  assert.match(shell, /paddingBottom: wide \? 48 : 140/);
  assert.match(shell, /patientDetails: \{ flex: 1, gap: 9 \}/);
  assert.match(shell, /padding: wide \? 23 : 19, gap: 14/);
  assert.match(assessment, /container: \{ gap: 22 \}/);
});

test('registration uses clean labels, line inputs and conditional fields', () => {
  assert.match(presentation, /presentationCoversCatalog/);
  assert.match(presentation, /sociodemographicQuestions/);
  assert.ok(presentation.indexOf("'socio-q04'") < presentation.indexOf("'socio-q03'"));
  assert.doesNotMatch(presentation, /_{2,}|☐/);
  assert.doesNotMatch(presentation, /Resposta fictícia|Não informe dados reais/);
  assert.match(presentation, /'Nome:'[\s\S]*?'Nome completo conforme documento'/);
  assert.match(presentation, /variant: 'line'/);
  assert.match(presentation, /'male-outline', 'female-outline', 'person-outline'/);
  assert.match(presentation, /function numberField[\s\S]*?'numeric'/);
  assert.match(presentation, /numberField\('socio-q08-quantidade'/);
  assert.match(presentation, /suggestions: religionSuggestions/);
  assert.match(presentation, /As barras aparecem sozinhas/);
  assert.match(assessment, /maxLength=\{field\.id === 'socio-q04' \? 10 : undefined\}/);

  const sex = {
    kind: 'radio',
    id: 'socio-q02',
    label: 'Sexo:',
    options: ['Masculino', 'Feminino', 'Outro'],
    helper: 'Selecione uma opção.',
    reveals: [{ option: 'Outro', field: { kind: 'text', id: 'socio-q02-outro' } }],
  };
  assert.equal(revealedFields(sex, { 'socio-q02': 'Outro' }).length, 1);
  assert.equal(revealedFields(sex, { 'socio-q02': 'Feminino' }).length, 0);
  assert.match(assessment, /<Ionicons name=\{field\.icon\}/);
  assert.match(assessment, /field\.icons\?\.\[optionIndex\]/);
});

test('smoking and alcohol follow-ups only appear for the relevant answers', () => {
  assert.equal((presentation.match(/choice\('radio', 'socio-q22'/g) ?? []).length, 1);
  assert.match(presentation, /choice\('radio', 'socio-q21'[\s\S]*?option: 'Não'[\s\S]*?'socio-q22'/);
  assert.match(presentation, /durationField\('socio-q22-tempo', 'Por quanto tempo fumou\?'\)/);
  assert.match(presentation, /durationField\('socio-q23-tempo', 'Há quanto tempo faz uso\?'\)/);
  assert.match(presentation, /function collectFieldIds/);

  const pastSmoking = {
    kind: 'radio',
    id: 'socio-q22',
    label: 'Já fumou no passado?',
    options: ['Sim', 'Não'],
    helper: 'Selecione uma opção.',
    reveals: [{
      option: 'Sim',
      field: { kind: 'text', id: 'socio-q22-tempo', label: 'Por quanto tempo fumou?' },
    }],
  };
  const currentSmoking = {
    kind: 'radio',
    id: 'socio-q21',
    label: 'Fuma atualmente?',
    options: ['Sim', 'Não'],
    helper: 'Selecione uma opção.',
    reveals: [{ option: 'Não', field: pastSmoking }],
  };

  assert.equal(revealedFields(currentSmoking, { 'socio-q21': 'Sim' }).length, 0);
  assert.deepEqual(revealedFields(currentSmoking, { 'socio-q21': 'Não' }).map(field => field.id), ['socio-q22']);
  assert.deepEqual(revealedFields(pastSmoking, { 'socio-q22': 'Sim' }).map(field => field.id), ['socio-q22-tempo']);
  assert.equal(revealedFields(pastSmoking, { 'socio-q22': 'Não' }).length, 0);
});

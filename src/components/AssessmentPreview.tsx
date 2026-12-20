import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { assessmentModules } from '../assessment/module-order';
import { sociodemographicQuestions, sociodemographicSource } from '../assessment/sociodemographic';
import {
  firstCursor, jumpTo, moveCursor, type AssessmentModule,
} from '../assessment/navigation';
import { getThemeColors, type ColorScheme } from '../theme/colors';
import { SilhouettesDemo } from './SilhouettesDemo';
import { MocaPreview } from './MocaPreview';
import { CharlsonPreview } from './CharlsonPreview';
import { MnaPreview } from './MnaPreview';
import { WhoqolOldPreview } from './WhoqolOldPreview';
import { SppbPreview } from './SppbPreview';
import { sppbPages } from '../assessment/sppb';
import { whoqolOldQuestions } from '../assessment/whoqol-old';
import { mnaItems, mnaInterpretation } from '../assessment/mna';
import { charlsonSections } from '../assessment/charlson';
import { ageFromBirthDate } from '../demo/patient-flow';
import { mocaSections } from '../assessment/moca';
import { demoOptions, demoMultiSelect } from '../assessment/demo-options';
import { clearDemoSession, loadDemoSnapshot, saveDemoAnswer, saveDemoCursor } from '../db/sociodemographic-demo';

/**
 * Source-aware navigator with non-identifying DEMO selections stored separately.
 * Free text, dates, numeric answers and real patient data stay locked pending
 * protection validation (#19). Source transcription still requires facsimile audit.
 */
const previewProtocol: AssessmentModule[] = assessmentModules.map(module => ({
  id: module.id,
  title: module.title,
  items: module.id === 'sociodemografico'
    ? sociodemographicQuestions.map(question => ({
      id: question.id,
      title: question.sourceText,
      kind: 'question' as const,
    }))
    : module.id === 'moca'
      ? mocaSections.map(section => ({ id: section.id, title: section.title, kind: 'instruction' as const }))
      : module.id === 'charlson'
        ? charlsonSections.map(section => ({ id: section.id, title: section.title, kind: 'instruction' as const }))
        : module.id === 'mna'
          ? [...mnaItems.map(item => ({ id: item.id, title: `${item.letter}. ${item.prompt}`, kind: 'instruction' as const })),
            { id: mnaInterpretation.id, title: mnaInterpretation.title, kind: 'instruction' as const }]
          : module.id === 'whoqol-old'
            ? whoqolOldQuestions.map(question => ({ id: question.id, title: `Q.${question.number} ${question.question}`, kind: 'instruction' as const }))
            : module.id === 'sppb'
              ? sppbPages.map(page => ({ id: page.id, title: page.title, kind: 'instruction' as const }))
              : [{ id: `preview-${module.id}`, title: 'Estrutura do módulo em preparação', kind: 'instruction' }],
}));

export function AssessmentPreview({ scheme }: { scheme: ColorScheme }) {
  const theme = getThemeColors(scheme);
  const [cursor, setCursor] = useState(() => firstCursor(previewProtocol));
  const [indexVisible, setIndexVisible] = useState(false);
  const [demoAnswers, setDemoAnswers] = useState<Record<string, string[]>>({});
  const [demoReady, setDemoReady] = useState(false);
  const [demoSaving, setDemoSaving] = useState(false);
  const [demoError, setDemoError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadDemoSnapshot().then(snapshot => {
      if (!active) return;
      setDemoAnswers(snapshot.answers);
      if (snapshot.currentItemId) {
        setCursor(jumpTo(previewProtocol, 'sociodemografico', snapshot.currentItemId));
      }
      setDemoReady(true);
    }).catch(() => {
      if (active) {
        setDemoError('Não foi possível carregar a demonstração local.');
        setDemoReady(true);
      }
    });
    return () => { active = false; };
  }, []);

  const currentIndex = assessmentModules.findIndex(module => module.id === cursor.moduleId);
  const current = assessmentModules[currentIndex];
  const sourceQuestion = cursor.moduleId === 'sociodemografico'
    ? sociodemographicQuestions.find(question => question.id === cursor.itemId) : undefined;
  const previous = useMemo(() => moveCursor(previewProtocol, cursor, 'previous'), [cursor]);
  const next = useMemo(() => moveCursor(previewProtocol, cursor, 'next'), [cursor]);

  const styles = StyleSheet.create({
    heading: { fontSize: 31, fontWeight: '800', color: theme.text },
    subtitle: { fontSize: 16, lineHeight: 24, color: theme.textSecondary },
    chip: { color: theme.primary, fontSize: 13, fontWeight: '800', letterSpacing: 1.1 },
    card: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 18, padding: 22, gap: 14 },
    cardHeading: { fontSize: 23, fontWeight: '800', color: theme.text },
    body: { fontSize: 15, color: theme.textSecondary, lineHeight: 23 },
    marker: { height: 7, borderRadius: 8, backgroundColor: theme.border, overflow: 'hidden' },
    progress: { height: 7, backgroundColor: theme.primary, borderRadius: 8 },
    actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    button: { minHeight: 50, paddingHorizontal: 18, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: theme.primary },
    outline: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
    disabled: { opacity: 0.4 },
    buttonText: { color: theme.primaryText, fontSize: 15, fontWeight: '700' },
    outlineText: { color: theme.text, fontSize: 15, fontWeight: '700' },
    indexItem: { minHeight: 52, borderColor: theme.border, borderWidth: 1, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
    selected: { borderColor: theme.primary, borderWidth: 2 },
    number: { color: theme.textSecondary, fontWeight: '800', minWidth: 28 },
    indexTitle: { color: theme.text, fontWeight: '600', flex: 1 },
    questionTitle: { color: theme.text, fontSize: 19, lineHeight: 29, fontWeight: '700' },
    option: { borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 16, minHeight: 52, justifyContent: 'center' },
    optionChosen: { borderWidth: 2, borderColor: theme.primary, backgroundColor: theme.background },
    optionText: { color: theme.text, fontSize: 16, fontWeight: '600' },
    warning: { color: theme.error, fontSize: 14, lineHeight: 21 },

  });

  function navigate(cursorTarget: { moduleId: string; itemId: string }) {
    setCursor(cursorTarget);
    setIndexVisible(false);
    if (cursorTarget.moduleId === 'sociodemografico' && demoReady) {
      void saveDemoCursor(cursorTarget.itemId).catch(() =>
        setDemoError('Não foi possível salvar a posição da demonstração.'));
    }
  }

  function goToModule(id: string) {
    navigate(jumpTo(previewProtocol, id));
  }

  async function chooseDemo(value: string) {
    if (!sourceQuestion || !demoReady || demoSaving) return;
    const questionId = sourceQuestion.id;
    const before = demoAnswers[questionId] ?? [];
    const selected = demoMultiSelect.has(sourceQuestion.number)
      ? (before.includes(value) ? before.filter(item => item !== value) : [...before, value])
      : (before.includes(value) ? [] : [value]);
    setDemoSaving(true);
    setDemoError(null);
    try {
      await saveDemoAnswer(questionId, selected);
      setDemoAnswers(previousAnswers => ({ ...previousAnswers, [questionId]: selected }));
    } catch {
      setDemoError('Falha ao salvar a opção de demonstração. Tente novamente.');
    } finally {
      setDemoSaving(false);
    }
  }

  async function resetDemo() {
    if (demoSaving) return;
    setDemoSaving(true);
    try {
      await clearDemoSession();
      setDemoAnswers({});
      setDemoError(null);
      setCursor(jumpTo(previewProtocol, 'sociodemografico'));
    } catch {
      setDemoError('Não foi possível limpar os dados de demonstração.');
    } finally {
      setDemoSaving(false);
    }
  }

  return <View style={{ gap: 17 }}>
    <Text style={styles.heading}>Avaliações</Text>
    <Text style={styles.subtitle}>Navegação pelos 12 módulos. O módulo 1 permite testar alternativas fictícias com salvamento offline, sem inserir dados pessoais ou respostas clínicas reais.</Text>
    <View style={styles.card}>
      <Text style={styles.chip}>DEMONSTRAÇÃO OFFLINE • SEM DADOS REAIS</Text>
      <Text style={styles.cardHeading}>{current.title}</Text>
      <Text style={styles.body}>Módulo {currentIndex + 1} de {assessmentModules.length} • Páginas {current.pages} do formulário original</Text>
      <View style={styles.marker} accessibilityLabel={`Módulo ${currentIndex + 1} de ${assessmentModules.length}`}>
        <View style={[styles.progress, { width: `${(currentIndex + 1) / assessmentModules.length * 100}%` }]} />
      </View>
      {current.id === 'silhuetas' ? <SilhouettesDemo scheme={scheme} /> : current.id === 'moca' ? <MocaPreview scheme={scheme} sectionId={cursor.itemId} /> : current.id === 'charlson' ? <CharlsonPreview scheme={scheme} age={ageFromBirthDate(demoAnswers['socio-q04']?.[0])} /> : current.id === 'mna' ? <MnaPreview scheme={scheme} itemId={cursor.itemId} /> : current.id === 'whoqol-old' ? <WhoqolOldPreview scheme={scheme} itemId={cursor.itemId} /> : current.id === 'sppb' ? <SppbPreview scheme={scheme} itemId={cursor.itemId} /> : sourceQuestion ? <>
        <Text style={styles.chip}>{sourceQuestion.section.toUpperCase()} • QUESTÃO {sourceQuestion.number} DE {sociodemographicQuestions.length}</Text>
        <Text style={styles.questionTitle}>{sourceQuestion.sourceText}</Text>
        <Text style={styles.body}>Página impressa {sourceQuestion.page === 1 ? '43' : '44'}. Fonte: {sociodemographicSource.title}. Transcrição pendente de revisão visual.</Text>
        {demoOptions[sourceQuestion.number] ? <View style={{ gap: 9 }}>
          {(demoOptions[sourceQuestion.number] ?? []).map(option => {
            const chosen = (demoAnswers[sourceQuestion.id] ?? []).includes(option);
            return <TouchableOpacity
              key={option} accessibilityRole="button" accessibilityState={{ selected: chosen, disabled: !demoReady || demoSaving }}
              disabled={!demoReady || demoSaving} style={[styles.option, chosen && styles.optionChosen]}
              onPress={() => { void chooseDemo(option); }}>
              <Text style={styles.optionText}>{chosen ? '● ' : '○ '}{option}</Text>
            </TouchableOpacity>;
          })}
          <Text style={styles.body}>{demoSaving ? 'Salvando exemplo…' : 'Alternativas fictícias salvas apenas no banco de demonstração deste aparelho.'}</Text>
          {[5, 8, 10, 12, 18, 19, 24, 25].includes(sourceQuestion.number) &&
            <Text style={styles.body}>Campos adicionais (“outro”, “quantos” ou “qual”) aguardam proteção dos dados clínicos.</Text>}
        </View> : <Text style={styles.body}>Campos de texto, data, números e moeda bloqueados até a proteção de dados ser validada. Não insira informações de pacientes.</Text>}
        {demoError ? <Text accessibilityRole="alert" style={styles.warning}>{demoError}</Text> : null}
      </> : <Text style={styles.body}>Módulo ainda sem questões transcritas nesta interface. A estrutura do formulário segue em preparação.</Text>}
      <Text style={styles.warning}>Somente demonstração com opções predefinidas. A versão atual não salva respostas clínicas reais e não calcula escores.</Text>
      {current.id === 'sociodemografico' && <TouchableOpacity accessibilityRole="button"
        disabled={demoSaving} onPress={() => { void resetDemo(); }}
        style={[styles.button, styles.outline]}>
        <Text style={styles.outlineText}>Limpar dados de demonstração</Text>
      </TouchableOpacity>}
    </View>
    <View style={styles.actionRow}>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !previous }}
        disabled={!previous} style={[styles.button, styles.outline, !previous && styles.disabled]}
        onPress={() => { if (previous) navigate(previous); }}>
        <Text style={styles.outlineText}>Anterior</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: indexVisible }}
        style={[styles.button, styles.outline]} onPress={() => setIndexVisible(value => !value)}>
        <Text style={styles.outlineText}>{indexVisible ? 'Fechar índice' : 'Índice'}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !next }}
        disabled={!next} style={[styles.button, !next && styles.disabled]}
        onPress={() => { if (next) navigate(next); }}>
        <Text style={styles.buttonText}>Próxima</Text>
      </TouchableOpacity>
    </View>
    {indexVisible && <View style={styles.card}>
      <Text style={styles.cardHeading}>Índice de módulos</Text>
      <Text style={styles.body}>Escolha um módulo ou uma questão do módulo 1. A transcrição ainda precisa de conferência visual com o PDF.</Text>
      {assessmentModules.map((module, index) => <TouchableOpacity
        key={module.id} accessibilityRole="button" accessibilityState={{ selected: module.id === current.id }}
        onPress={() => goToModule(module.id)}
        style={[styles.indexItem, module.id === current.id && styles.selected]}>
        <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{module.title}</Text>
      </TouchableOpacity>)}
      {current.id === 'sppb' && sppbPages.map((page, index) => <TouchableOpacity
        key={page.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === page.id }}
        onPress={() => { navigate(jumpTo(previewProtocol, 'sppb', page.id)); }}
        style={[styles.indexItem, cursor.itemId === page.id && styles.selected]}>
        <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{page.printedPage} — {page.title}</Text>
      </TouchableOpacity>)}
      {current.id === 'whoqol-old' && whoqolOldQuestions.map((question, index) => <TouchableOpacity
        key={question.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === question.id }}
        onPress={() => { navigate(jumpTo(previewProtocol, 'whoqol-old', question.id)); }}
        style={[styles.indexItem, cursor.itemId === question.id && styles.selected]}>
        <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>Q.{question.number} — {question.question.slice(0, 86)}</Text>
      </TouchableOpacity>)}
      {current.id === 'mna' && [...mnaItems.map(item => ({ id: item.id, title: `${item.letter}. ${item.prompt}` })),
        { id: mnaInterpretation.id, title: mnaInterpretation.title }].map((item, index) => <TouchableOpacity
        key={item.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === item.id }}
        onPress={() => { navigate(jumpTo(previewProtocol, 'mna', item.id)); }}
        style={[styles.indexItem, cursor.itemId === item.id && styles.selected]}>
        <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{item.title}</Text>
      </TouchableOpacity>)}
      {current.id === 'charlson' && charlsonSections.map((section, index) => <TouchableOpacity
        key={section.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === section.id }}
        onPress={() => { navigate(jumpTo(previewProtocol, 'charlson', section.id)); }}
        style={[styles.indexItem, cursor.itemId === section.id && styles.selected]}>
        <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{section.title}</Text>
      </TouchableOpacity>)}
      {current.id === 'moca' && mocaSections.map((section, index) => <TouchableOpacity
        key={section.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === section.id }}
        onPress={() => { navigate(jumpTo(previewProtocol, 'moca', section.id)); }}
        style={[styles.indexItem, cursor.itemId === section.id && styles.selected]}>
        <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{section.title}</Text>
      </TouchableOpacity>)}
      {current.id === 'sociodemografico' && sociodemographicQuestions.map(question => <TouchableOpacity
        key={question.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === question.id }}
        onPress={() => { navigate(jumpTo(previewProtocol, 'sociodemografico', question.id)); }}
        style={[styles.indexItem, cursor.itemId === question.id && styles.selected]}>
        <Text style={styles.number}>{String(question.number).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{question.section} — {question.sourceText.replace(/☐/g, '').slice(0, 90)}</Text>
      </TouchableOpacity>)}
    </View>}
  </View>;
}

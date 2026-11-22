import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { assessmentModules } from '../assessment/module-order';
import { sociodemographicQuestions, sociodemographicSource } from '../assessment/sociodemographic';
import {
  firstCursor, jumpTo, moveCursor, type AssessmentModule,
} from '../assessment/navigation';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/**
 * Source-aware, read-only navigator. Questionnaire text is transcribed from
 * the user's document but not verified against original page images yet.
 * No answer inputs or persistence are accessible before security review.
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
    : [{ id: `preview-${module.id}`, title: 'Estrutura do módulo em preparação', kind: 'instruction' }],
}));

export function AssessmentPreview({ scheme }: { scheme: ColorScheme }) {
  const theme = getThemeColors(scheme);
  const [cursor, setCursor] = useState(() => firstCursor(previewProtocol));
  const [indexVisible, setIndexVisible] = useState(false);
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
  });

  function goToModule(id: string) {
    setCursor(jumpTo(previewProtocol, id));
    setIndexVisible(false);
  }

  return <View style={{ gap: 17 }}>
    <Text style={styles.heading}>Avaliações</Text>
    <Text style={styles.subtitle}>Prévia de navegação dos 12 módulos. O primeiro já contém a transcrição das 27 questões, somente para conferência: sem preenchimento ou salvamento de respostas.</Text>
    <View style={styles.card}>
      <Text style={styles.chip}>REVISÃO DO FORMULÁRIO • SEM DADOS REAIS</Text>
      <Text style={styles.cardHeading}>{current.title}</Text>
      <Text style={styles.body}>Módulo {currentIndex + 1} de {assessmentModules.length} • Páginas {current.pages} do formulário original</Text>
      <View style={styles.marker} accessibilityLabel={`Módulo ${currentIndex + 1} de ${assessmentModules.length}`}>
        <View style={[styles.progress, { width: `${(currentIndex + 1) / assessmentModules.length * 100}%` }]} />
      </View>
      {sourceQuestion ? <>
        <Text style={styles.chip}>{sourceQuestion.section.toUpperCase()} • QUESTÃO {sourceQuestion.number} DE {sociodemographicQuestions.length}</Text>
        <Text style={styles.questionTitle}>{sourceQuestion.sourceText}</Text>
        <Text style={styles.body}>Transcrição da página impressa {sourceQuestion.page === 1 ? '43' : '44'} ({sourceQuestion.page} do PDF). A grafia e as alternativas precisam ser conferidas com a imagem original. Fonte: {sociodemographicSource.title}.</Text>
      </> : <Text style={styles.body}>Módulo ainda sem questões transcritas nesta interface. A estrutura do formulário segue em preparação.</Text>}
      <Text style={styles.body}>Somente leitura. Não existem campos de resposta, salvamento de dados clínicos ou cálculo de escores nesta tela.</Text>
    </View>
    <View style={styles.actionRow}>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !previous }}
        disabled={!previous} style={[styles.button, styles.outline, !previous && styles.disabled]}
        onPress={() => { if (previous) setCursor(previous); }}>
        <Text style={styles.outlineText}>Anterior</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: indexVisible }}
        style={[styles.button, styles.outline]} onPress={() => setIndexVisible(value => !value)}>
        <Text style={styles.outlineText}>{indexVisible ? 'Fechar índice' : 'Índice'}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !next }}
        disabled={!next} style={[styles.button, !next && styles.disabled]}
        onPress={() => { if (next) setCursor(next); }}>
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
      {current.id === 'sociodemografico' && sociodemographicQuestions.map(question => <TouchableOpacity
        key={question.id} accessibilityRole="button" accessibilityState={{ selected: cursor.itemId === question.id }}
        onPress={() => { setCursor(jumpTo(previewProtocol, 'sociodemografico', question.id)); setIndexVisible(false); }}
        style={[styles.indexItem, cursor.itemId === question.id && styles.selected]}>
        <Text style={styles.number}>{String(question.number).padStart(2, '0')}</Text>
        <Text style={styles.indexTitle}>{question.section} — {question.sourceText.replace(/☐/g, '').slice(0, 90)}</Text>
      </TouchableOpacity>)}
    </View>}
  </View>;
}

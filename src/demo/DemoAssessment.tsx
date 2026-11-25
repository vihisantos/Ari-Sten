import React, { useEffect, useMemo, useRef, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { assessmentModules } from '../assessment/module-order';
import { mocaSections } from '../assessment/moca';
import { charlsonAgeGroups, charlsonConditions, charlsonSections } from '../assessment/charlson';
import { mnaInterpretation, mnaItems } from '../assessment/mna';
import { whoqolOldQuestions } from '../assessment/whoqol-old';
import { sppbPages } from '../assessment/sppb';
import { MocaPreview } from '../components/MocaPreview';
import { SppbPreview } from '../components/SppbPreview';
import { SilhouettesDemo } from '../components/SilhouettesDemo';
import { VisuospatialTrail } from '../components/VisuospatialTrail';
import { VisuospatialCube } from '../components/VisuospatialCube';
import { PatientContextCard } from './PatientContextCard';
import { colors, getThemeColors, type ColorScheme } from '../theme/colors';
import {
  applyAnswer,
  buildLayout,
  cursorForModuleSection,
  cursorForSection,
  isFirstCursor,
  isLastCursor,
  nextCursor,
  previousCursor,
  progressFor,
  revealedFields,
  toggleChoiceAnswer,
  type DemoChoiceField,
  type DemoCursor,
  type DemoField,
  type DemoSection,
} from './assessment-flow';
import type { DemoAnswerValue, DemoAnswers } from './data';
import {
  clampCursorToLayouts,
  clampCursorToModules,
  reconcileCursorAfterLayoutChange,
  sameCursor,
  type DemoDrawings,
  type StrokeUpdate,
} from './assessment-progress';
import { moduleIconFor } from './module-picker';
import {
  ageFromBirthDate,
  applyBirthDateAnswer,
  canFinishPatient,
  patientNameFromAnswers,
} from './patient-flow';
import { sociodemographicPresentation } from './question-presentation';

import { remainingDemoSections } from './remaining-modules';

const developmentModules = new Set<string>();
const fictionalHelper = 'Resposta fictícia. Nada é salvo; não informe dados reais.';

export function buildSections(moduleId: string): DemoSection[] {
  if (moduleId === 'sociodemografico') {
    // Demo presentation is explicit: clean labels, birth date before age and
    // conditional fields. The clinical transcription catalog stays untouched.
    return [
      { id: 'dados-pessoais', title: 'Dados pessoais', fields: sociodemographicPresentation.slice(0, 7) },
      { id: 'situacao-social', title: 'Situação familiar e social', fields: sociodemographicPresentation.slice(7, 12) },
      { id: 'condicoes-economicas', title: 'Condições econômicas', fields: sociodemographicPresentation.slice(12, 16) },
      { id: 'saude-habitos', title: 'Saúde e hábitos', fields: sociodemographicPresentation.slice(16) },
    ];
  }
  if (moduleId === 'moca') {
    return mocaSections.map(section => ({
      id: section.id,
      title: section.title,
      caption: `Página impressa ${section.printedPage} • figura e texto originais`,
      fields: [
        ...(section.id === 'moca-visuoespacial' ? [
          { kind: 'interactive' as const, id: 'moca-trilha', interactive: 'visuospatial-trail' as const },
          { kind: 'interactive' as const, id: 'moca-cubo', interactive: 'visuospatial-cube' as const },
        ] : []),
        { kind: 'reference', id: section.id, reference: `moca:${section.id}` },
      ],
    }));
  }
  if (moduleId === 'charlson') {
    const [ageSection, conditionSection] = charlsonSections;
    return [
      {
        id: ageSection.id,
        title: ageSection.title,
        fields: [{
          kind: 'radio',
          id: ageSection.id,
          label: 'Grupo etário',
          options: charlsonAgeGroups.map(group => group.label),
          helper: 'Alternativas mantidas exatamente como transcritas. Nenhuma pontuação é calculada.',
        }],
      },
      {
        id: conditionSection.id,
        title: conditionSection.title,
        fields: [{
          kind: 'check',
          id: conditionSection.id,
          label: 'Condições clínicas',
          options: charlsonConditions.map(condition => condition.label),
          helper: 'Alternativas mantidas exatamente como transcritas. Nenhuma pontuação é calculada.',
        }],
      },
    ];
  }
  if (moduleId === 'mna') {
    const bySection = (name: 'Triagem' | 'Avaliação global'): DemoField[] =>
      mnaItems.filter(item => item.section === name).map(item => item.options
        ? {
            kind: 'radio' as const,
            id: item.id,
            label: `${item.letter}. ${item.prompt}`,
            options: item.options.map(option => option.text),
            helper: 'Alternativas originais. Nenhuma pontuação é calculada.',
          }
        : {
            kind: 'text' as const,
            id: item.id,
            label: `${item.letter}. ${item.prompt}`,
            placeholder: 'Somente demonstração',
            keyboard: 'default' as const,
            helper: item.notes ? item.notes.join('\n') : fictionalHelper,
          });
    return [
      { id: 'mna-triagem', title: 'Triagem', fields: bySection('Triagem') },
      {
        id: 'mna-global',
        title: 'Avaliação global',
        fields: [
          ...bySection('Avaliação global'),
          { kind: 'reference', id: mnaInterpretation.id, reference: 'mna-interpretation' },
        ],
      },
    ];
  }
  if (moduleId === 'whoqol-old') {
    return [49, 50].map(page => ({
      id: `whoqol-page-${page}`,
      title: `Página ${page}`,
      caption: 'Itens na ordem do instrumento original',
      fields: whoqolOldQuestions
        .filter(question => question.page === page)
        .map(question => ({
          kind: 'radio' as const,
          id: question.id,
          label: `Q.${question.number} ${question.question}`,
          options: question.options,
          helper: 'Escala original reproduzida. Nenhum escore é calculado.',
        })),
    }));
  }
  if (moduleId === 'sppb') {
    return sppbPages.map(page => ({
      id: page.id,
      title: `Página ${page.printedPage} — ${page.title}`,
      caption: 'Páginas originais offline, sem cronometração nem cálculo',
      fields: [{ kind: 'reference', id: page.id, reference: `sppb:${page.id}` }],
    }));
  }
  if (moduleId === 'silhuetas') {
    return [{
      id: 'silhuetas-demo',
      title: 'Escala de 9 silhuetas',
      caption: 'Demonstração visual com escolhas fictícias',
      fields: [{ kind: 'reference', id: 'silhuetas-demo', reference: 'silhuetas' }],
    }];
  }
  const remaining = remainingDemoSections[moduleId];
  if (remaining) return remaining;
  const module = assessmentModules.find(item => item.id === moduleId);
  return [{
    id: `development-${moduleId}`,
    title: 'Módulo em desenvolvimento',
    caption: module ? `Páginas ${module.pages} do formulário original` : undefined,
    development: true,
    fields: [],
  }];
}

function makeStyles(theme: ReturnType<typeof getThemeColors>) {
  return StyleSheet.create({
    container: { gap: 22 },
    header: { backgroundColor: colors.brand.deepTeal, borderRadius: 18, padding: 16, gap: 10 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    eyebrow: { color: colors.brand.turquoise, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
    progressLabel: { color: colors.brand.white, fontSize: 13, fontWeight: '800' },
    headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    headerIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#12596A',
      alignItems: 'center', justifyContent: 'center' },
    headerTitleText: { flex: 1, gap: 3 },
    heading: { color: colors.brand.white, fontSize: 21, fontWeight: '800' },
    caption: { color: '#D2ECED', fontSize: 12, lineHeight: 18 },
    progressTrack: { height: 6, borderRadius: 6, backgroundColor: '#12596A', overflow: 'hidden' },
    progressFill: { height: 6, borderRadius: 6, backgroundColor: colors.brand.turquoise },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    indexButton: { borderWidth: 1, borderColor: colors.brand.turquoise, borderRadius: 9,
      paddingVertical: 6, paddingHorizontal: 11 },
    indexButtonText: { color: colors.brand.turquoise, fontSize: 12, fontWeight: '800' },
    sectionStrip: { paddingVertical: 1 },
    sectionChip: { borderWidth: 1, borderColor: '#12596A', borderRadius: 18, paddingVertical: 6,
      paddingHorizontal: 11, marginRight: 7 },
    sectionChipActive: { backgroundColor: colors.brand.turquoise, borderColor: colors.brand.turquoise },
    sectionChipText: { color: '#D2ECED', fontSize: 12, fontWeight: '700' },
    sectionChipTextActive: { color: colors.brand.deepTeal },
    pageStrip: { paddingVertical: 3, flexDirection: 'row', alignItems: 'center' },
    pageDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#12596A', marginRight: 7 },
    pageDotActive: { width: 18, backgroundColor: colors.brand.turquoise },
    sectionCard: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
      borderRadius: 18, padding: 18, gap: 14 },
    sectionHeading: { color: theme.text, fontSize: 22, fontWeight: '800' },
    sectionCaption: { color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    field: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border,
      borderRadius: 14, padding: 15, gap: 10 },
    fieldLabel: { color: theme.text, fontSize: 16, fontWeight: '700', lineHeight: 24 },
    fieldTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    fieldIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: theme.background,
      alignItems: 'center', justifyContent: 'center' },
    helper: { color: theme.textSecondary, fontSize: 13, lineHeight: 19 },
    input: { minHeight: 50, borderWidth: 1, borderColor: theme.border, borderRadius: 11,
      backgroundColor: theme.surface, color: theme.text, paddingHorizontal: 14, fontSize: 16 },
    lineInput: { minHeight: 46, borderWidth: 0, borderBottomWidth: 1, borderColor: theme.primary,
      borderRadius: 0, backgroundColor: 'transparent', paddingHorizontal: 0, fontSize: 16 },
    computedInput: { color: theme.primary, fontWeight: '800' },
    suggestionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    suggestionChip: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border,
      borderRadius: 14, paddingVertical: 6, paddingHorizontal: 10 },
    suggestionChipText: { color: theme.textSecondary, fontSize: 12, fontWeight: '700' },
    reveal: { marginLeft: 12, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: theme.primary },
    option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48,
      borderWidth: 1, borderColor: theme.border, borderRadius: 11, paddingHorizontal: 13,
      backgroundColor: theme.surface },
    optionActive: { borderColor: theme.primary, borderWidth: 2, backgroundColor: theme.background },
    marker: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: theme.primary,
      alignItems: 'center', justifyContent: 'center' },
    markerActive: { backgroundColor: theme.primary },
    optionText: { color: theme.text, fontSize: 15, flex: 1, lineHeight: 21 },
    optionIcon: { width: 22, alignItems: 'center' },
    footer: { flexDirection: 'row', gap: 12 },
    footerButton: { flex: 1, minHeight: 54, borderRadius: 12, alignItems: 'center',
      justifyContent: 'center', backgroundColor: theme.primary },
    footerSecondary: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
    footerDisabled: { opacity: 0.45 },
    footerText: { color: theme.primaryText, fontSize: 16, fontWeight: '800' },
    footerSecondaryText: { color: theme.text, fontSize: 16, fontWeight: '800' },
    development: { color: theme.error, fontSize: 15, lineHeight: 22 },
    formError: { color: theme.error, fontSize: 14, lineHeight: 20, fontWeight: '700' },
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalSheet: { backgroundColor: theme.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
      padding: 20, maxHeight: '85%' },
    modalTitle: { color: theme.text, fontSize: 21, fontWeight: '800', marginBottom: 14 },
    modalItem: { paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: theme.border },
    modalItemActive: { backgroundColor: theme.background },
    modalItemText: { color: theme.text, fontSize: 16, fontWeight: '700' },
    modalSubText: { color: theme.textSecondary, fontSize: 13, marginTop: 3 },
    close: { color: theme.primary, fontWeight: '800', fontSize: 16, marginBottom: 10 },
  });
}

export function DemoAssessment({
  scheme,
  answers,
  onAnswersChange,
  mode = 'avaliacao',
  startModuleIndex = 0,
  patientName,
  onFinish,
  onCancel,
  onComplete,
  onDrawingFocusChange,
  cursor,
  onCursorChange,
  drawings,
  onDrawingChange,
}: {
  scheme: ColorScheme;
  answers: DemoAnswers;
  onAnswersChange: (answers: DemoAnswers) => void;
  /** Cadastro reuses the sociodemographic catalog before the assessment starts. */
  mode?: 'cadastro' | 'avaliacao';
  startModuleIndex?: number;
  patientName?: string;
  onFinish?: (answers: DemoAnswers) => void;
  onCancel?: () => void;
  onComplete?: () => void;
  onDrawingFocusChange?: (active: boolean) => void;
  /** Cursor e traços pertencem à sessão e sobrevivem à troca de aba. */
  cursor: DemoCursor;
  onCursorChange: React.Dispatch<React.SetStateAction<DemoCursor>>;
  drawings: DemoDrawings;
  onDrawingChange: (key: string, update: StrokeUpdate) => void;
}) {
  const { width } = useWindowDimensions();
  const budget = width >= 800 ? 5 : 3;
  const theme = useMemo(() => getThemeColors(scheme), [scheme]);
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const registration = mode === 'cadastro';
  const moduleCount = registration ? 1 : assessmentModules.length;
  const [indexOpen, setIndexOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const visibleFieldIds = useRef<readonly string[]>([]);
  const lastBudget = useRef(budget);
  const moduleSafeCursor = clampCursorToModules(cursor, moduleCount);
  const { moduleIndex } = moduleSafeCursor;
  const currentModule = registration
    ? { ...assessmentModules[0], title: 'Novo paciente' }
    : assessmentModules[moduleIndex] ?? assessmentModules[0];
  const sections = useMemo(() => buildSections(currentModule.id), [currentModule.id]);
  const layouts = useMemo(() => buildLayout(sections, budget), [sections, budget]);
  const safeCursor = clampCursorToLayouts(moduleSafeCursor, layouts);
  const { sectionIndex, pageIndex } = safeCursor;
  const section = layouts[sectionIndex];
  const pages = section?.pages ?? [];
  const page = pages[pageIndex];
  const isDevelopment = developmentModules.has(currentModule.id);
  const progress = progressFor(safeCursor, layouts, moduleCount);
  const atStart = registration
    ? isFirstCursor(safeCursor)
    : safeCursor.moduleIndex === startModuleIndex
      && safeCursor.sectionIndex === 0 && safeCursor.pageIndex === 0;
  const atEnd = isLastCursor(safeCursor, layouts, moduleCount);

  // Uma rotação muda a paginação (3 -> 5 campos). Revalida o cursor antes de
  // renderizar e tenta manter o mesmo campo visível em vez de só o número do quadro.
  useEffect(() => {
    const safe = clampCursorToModules(clampCursorToLayouts(cursor, layouts), moduleCount);
    if (!sameCursor(safe, cursor)) {
      onCursorChange(safe);
      return;
    }
    if (lastBudget.current === budget) return;
    lastBudget.current = budget;
    const reconciled = reconcileCursorAfterLayoutChange(cursor, layouts, visibleFieldIds.current);
    if (!sameCursor(reconciled, cursor)) onCursorChange(reconciled);
  }, [budget, cursor, layouts, moduleCount, onCursorChange]);

  useEffect(() => {
    visibleFieldIds.current = page?.fields.map(field => field.id) ?? [];
  }, [page]);

  function updateAnswer(id: string, value: DemoAnswerValue) {
    setFormError('');
    if (id === 'socio-q04') {
      onAnswersChange(applyBirthDateAnswer(answers, value));
      return;
    }
    onAnswersChange(applyAnswer(answers, id, value));
  }

  function toggleOption(field: DemoChoiceField, option: string) {
    setFormError('');
    onAnswersChange(toggleChoiceAnswer(answers, field, option));
  }

  function goNext() {
    if (registration && atEnd) {
      if (!canFinishPatient(answers)) {
        setFormError('Informe o nome do paciente para continuar.');
        return;
      }
      onFinish?.(answers);
      return;
    }
    if (!registration && atEnd) {
      onComplete?.();
      return;
    }
    onCursorChange(nextCursor(safeCursor, layouts, moduleCount));
  }

  function goBack() {
    onCursorChange(previousCursor(safeCursor, layouts));
  }

  function selectSection(index: number) {
    onCursorChange(cursorForSection(safeCursor, index));
  }

  function goTo(module: number, targetSection: number) {
    onCursorChange(cursorForModuleSection(module, targetSection));
    setIndexOpen(false);
  }

  function renderField(field: DemoField) {
    if (field.kind === 'reference') {
      if (field.reference.startsWith('moca:')) {
        return <MocaPreview scheme={scheme} sectionId={field.reference.slice(5)} />;
      }
      if (field.reference.startsWith('sppb:')) {
        return <SppbPreview scheme={scheme} itemId={field.reference.slice(5)} />;
      }
      if (field.reference === 'silhuetas') {
        return <SilhouettesDemo scheme={scheme} />;
      }
      return <>
        <Text style={styles.sectionHeading}>{mnaInterpretation.title}</Text>
        {mnaInterpretation.sourceInstructions.map((line, index) =>
          <Text key={index} style={styles.sectionCaption}>{line}</Text>)}
        <Text style={styles.development}>Texto original reproduzido. Nenhuma pontuação ou interpretação clínica foi calculada nesta demonstração.</Text>
      </>;
    }
    if (field.kind === 'interactive') {
      const drawingProps = {
        strokes: drawings[field.id] ?? [],
        onStrokesChange: (update: StrokeUpdate) => onDrawingChange(field.id, update),
        onDrawingFocusChange,
      };
      if (field.interactive === 'visuospatial-trail') {
        return <VisuospatialTrail {...drawingProps} />;
      }
      return <VisuospatialCube onDone={goNext} {...drawingProps} />;
    }
    if (field.kind === 'text') {
      const stored = field.computed === 'age'
        ? ageFromBirthDate(answers['socio-q04'])
        : answers[field.id];
      return <>
        <View style={styles.fieldTop}>
          {field.icon ? <View style={styles.fieldIcon}>
            <Ionicons name={field.icon} size={17} color={theme.primary} importantForAccessibility="no" />
          </View> : null}
          <Text style={styles.fieldLabel}>{field.label}</Text>
        </View>
        <TextInput
          accessibilityLabel={field.label}
          style={[styles.input, field.variant === 'line' && styles.lineInput,
            field.computed && styles.computedInput]}
          value={typeof stored === 'string' ? stored : ''}
          onChangeText={text => updateAnswer(field.id, text)}
          placeholder={field.placeholder}
          placeholderTextColor={theme.textSecondary}
          keyboardType={field.keyboard}
          maxLength={field.id === 'socio-q04' ? 10 : undefined}
          editable={field.editable !== false}
          autoCorrect={false}
          autoCapitalize={field.keyboard === 'numeric' ? 'none' : 'sentences'}
        />
        {field.suggestions ? <View style={styles.suggestionRow}>
          {field.suggestions.map(suggestion => <TouchableOpacity
            key={suggestion}
            accessibilityRole="button"
            accessibilityLabel={`Usar ${suggestion}`}
            onPress={() => updateAnswer(field.id, suggestion)}
            style={styles.suggestionChip}
          >
            <Text style={styles.suggestionChipText}>{suggestion}</Text>
          </TouchableOpacity>)}
        </View> : null}
        <Text style={styles.helper}>{field.helper}</Text>
      </>;
    }
    const value = answers[field.id];
    const selectedValues = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
    return <>
      <Text style={styles.fieldLabel}>{field.label}</Text>
      {field.options.map((option, optionIndex) => {
        const selected = selectedValues.includes(option);
        const icon = field.icons?.[optionIndex]
          ?? (field.kind === 'check' ? 'checkmark-outline' : 'chevron-forward-outline');
        return <TouchableOpacity
          key={option}
          accessibilityRole={field.kind === 'radio' ? 'radio' : 'checkbox'}
          accessibilityState={{ selected }}
          style={[styles.option, selected && styles.optionActive]}
          onPress={() => toggleOption(field, option)}
        >
          <View style={styles.optionIcon}>
            <Ionicons name={icon} size={18} color={selected ? theme.primary : theme.textSecondary}
              importantForAccessibility="no" />
          </View>
          <View style={[styles.marker, selected && styles.markerActive]} />
          <Text style={styles.optionText}>{option}</Text>
        </TouchableOpacity>;
      })}
      <Text style={styles.helper}>{field.helper}</Text>
      {revealedFields(field, answers).map(extra => <View key={extra.id} style={styles.reveal}>
        {renderField(extra)}
      </View>)}
    </>;
  }

  return <View style={styles.container}>
    <PatientContextCard
      name={patientName ?? patientNameFromAnswers(answers)}
      answers={answers}
      phase={registration ? 'cadastro' : 'avaliacao'}
    />
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.eyebrow}>
          {registration ? 'CADASTRO DO PACIENTE' : `MÓDULO ${moduleIndex + 1} DE ${assessmentModules.length}`}
        </Text>
        <Text style={styles.progressLabel}>{Math.round(progress)}%</Text>
      </View>
      <View style={styles.headerTitleRow}>
        <View style={styles.headerIcon}>
          <Ionicons name={registration ? 'person-outline' : moduleIconFor(currentModule.id)}
            size={21} color={colors.brand.turquoise} importantForAccessibility="no" />
        </View>
        <View style={styles.headerTitleText}>
          <Text style={styles.heading}>{registration ? 'Dados do paciente' : currentModule.title}</Text>
          <Text style={styles.caption}>
            {registration
              ? 'Preencha os dados para escolher o primeiro módulo.'
              : 'Avance pelos quadros na ordem do instrumento.'}
          </Text>
        </View>
      </View>
      <View style={styles.progressTrack} accessibilityLabel={`Progresso ${Math.round(progress)} por cento`}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.headerRow}>
        <Text style={styles.caption}>Seção {sectionIndex + 1} de {sections.length} • Quadro {pageIndex + 1} de {pages.length}</Text>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: indexOpen }}
          onPress={() => setIndexOpen(true)} style={styles.indexButton}>
          <Text style={styles.indexButtonText}>Seções</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sectionStrip}>
        {sections.map((item, index) => <TouchableOpacity
          key={item.id}
          accessibilityRole="button"
          accessibilityState={{ selected: index === sectionIndex }}
          onPress={() => selectSection(index)}
          style={[styles.sectionChip, index === sectionIndex && styles.sectionChipActive]}
        >
          <Text style={[styles.sectionChipText, index === sectionIndex && styles.sectionChipTextActive]}>{item.title}</Text>
        </TouchableOpacity>)}
      </ScrollView>
      {pages.length > 1 && <View style={styles.pageStrip}>
        {pages.map((item, index) => <TouchableOpacity
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`Quadro ${index + 1} de ${pages.length}`}
          accessibilityState={{ selected: index === pageIndex }}
          onPress={() => onCursorChange({ ...safeCursor, pageIndex: index })}
          style={[styles.pageDot, index === pageIndex && styles.pageDotActive]}
        />)}
      </View>}
    </View>

    <View style={styles.sectionCard}>
      <Text style={styles.sectionHeading}>{section?.title ?? 'Seção indisponível'}</Text>
      {section?.caption ? <Text style={styles.sectionCaption}>{section.caption}</Text> : null}
      {section?.development || isDevelopment ? <Text style={styles.development}>
        Módulo em desenvolvimento: o conteúdo original ainda não foi transcrito nesta interface. Nenhuma resposta é solicitada.
      </Text> : null}
      {page
        ? pages[pageIndex].fields.map(field => <View key={field.id} style={styles.field}>{renderField(field)}</View>)
        : <Text style={styles.development}>Nenhum quadro disponível nesta seção. Use o índice para escolher outra.</Text>}
    </View>

    {formError ? <Text style={styles.formError} accessibilityRole="alert">{formError}</Text> : null}

    <View style={styles.footer}>
      {registration && atStart ? (
        <TouchableOpacity accessibilityRole="button" onPress={onCancel}
          style={[styles.footerButton, styles.footerSecondary]}>
          <Text style={styles.footerSecondaryText}>Cancelar</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: atStart }}
          disabled={atStart} onPress={goBack}
          style={[styles.footerButton, styles.footerSecondary, atStart && styles.footerDisabled]}>
          <Text style={styles.footerSecondaryText}>Voltar</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity accessibilityRole="button" onPress={goNext} style={styles.footerButton}>
        <Text style={styles.footerText}>
          {registration && atEnd ? 'Escolher módulo' : atEnd ? 'Ver termos' : 'Continuar'}
        </Text>
      </TouchableOpacity>
    </View>

    <Modal visible={indexOpen} animationType="slide" transparent onRequestClose={() => setIndexOpen(false)}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalSheet}>
          <TouchableOpacity accessibilityRole="button" onPress={() => setIndexOpen(false)}>
            <Text style={styles.close}>Fechar índice</Text>
          </TouchableOpacity>
          <ScrollView>
            <Text style={styles.modalTitle}>Índice de seções</Text>
            {assessmentModules.map((module, modulePosition) => {
              const moduleSections = buildLayout(buildSections(module.id), budget);
              return <View key={module.id}>
                <Text style={styles.modalItemText}>{modulePosition + 1}. {module.title}</Text>
                {moduleSections.map((item, sectionPosition) => <TouchableOpacity
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => goTo(modulePosition, sectionPosition)}
                  style={[styles.modalItem, modulePosition === moduleIndex && sectionPosition === sectionIndex && styles.modalItemActive]}
                >
                  <Text style={styles.modalItemText}>{item.title}</Text>
                  <Text style={styles.modalSubText}>
                    {developmentModules.has(module.id)
                      ? 'Em desenvolvimento'
                      : `${item.pages.length} quadro(s) • ir para esta seção`}
                  </Text>
                </TouchableOpacity>)}
              </View>;
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </View>;
}

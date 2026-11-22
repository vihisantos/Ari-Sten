import React, { useMemo, useState } from 'react';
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
import { sociodemographicQuestions } from '../assessment/sociodemographic';
import { demoLockedNumbers, demoMultiSelect, demoOptions } from '../assessment/demo-options';
import { mocaSections } from '../assessment/moca';
import { charlsonAgeGroups, charlsonConditions, charlsonSections } from '../assessment/charlson';
import { mnaInterpretation, mnaItems } from '../assessment/mna';
import { whoqolOldQuestions } from '../assessment/whoqol-old';
import { sppbPages } from '../assessment/sppb';
import { MocaPreview } from '../components/MocaPreview';
import { SppbPreview } from '../components/SppbPreview';
import { SilhouettesDemo } from '../components/SilhouettesDemo';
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
  toggleChoiceAnswer,
  type DemoChoiceField,
  type DemoCursor,
  type DemoField,
  type DemoSection,
} from './assessment-flow';
import type { DemoAnswerValue, DemoAnswers } from './data';
import { canFinishPatient } from './patient-flow';

const lockedNumbers: readonly number[] = demoLockedNumbers;
const dateQuestions = new Set([4]);
const numericQuestions = new Set([3, 4, 11, 14]);
const developmentModules = new Set(['preensao-palmar', 'tug', 'gds', 'lawton', 'katz']);
const fictionalHelper = 'Resposta fictícia. Nada é salvo; não informe dados reais.';

function sociodemographicField(question: {
  id: string;
  number: number;
  sourceText: string;
}): DemoField {
  const options = demoOptions[question.number];
  if (options) {
    return {
      kind: demoMultiSelect.has(question.number) ? 'check' : 'radio',
      id: question.id,
      label: question.sourceText,
      options,
      helper: 'Alternativas reproduzidas do instrumento original. ' + fictionalHelper,
    };
  }
  return {
    kind: 'text',
    id: question.id,
    label: question.sourceText,
    placeholder: dateQuestions.has(question.number) ? 'dd/mm/aaaa' : 'Somente demonstração',
    keyboard: numericQuestions.has(question.number) ? 'numeric' : 'default',
    helper: lockedNumbers.includes(question.number)
      ? 'Campo do documento original. ' + fictionalHelper
      : 'Campo livre. ' + fictionalHelper,
  };
}

function buildSections(moduleId: string): DemoSection[] {
  if (moduleId === 'sociodemografico') {
    const groups = new Map<string, DemoField[]>();
    for (const question of sociodemographicQuestions) {
      const fields = groups.get(question.section) ?? [];
      fields.push(sociodemographicField(question));
      groups.set(question.section, fields);
    }
    return [...groups.entries()].map(([title, fields]) => ({ id: title, title, fields }));
  }
  if (moduleId === 'moca') {
    return mocaSections.map(section => ({
      id: section.id,
      title: section.title,
      caption: `Página impressa ${section.printedPage} • figura e texto originais`,
      fields: [{ kind: 'reference', id: section.id, reference: `moca:${section.id}` }],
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
    header: { backgroundColor: colors.brand.deepTeal, borderRadius: 18, padding: 20, gap: 12 },
    eyebrow: { color: colors.brand.turquoise, fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
    heading: { color: colors.brand.white, fontSize: 24, fontWeight: '800' },
    caption: { color: '#D2ECED', fontSize: 13, lineHeight: 20 },
    progressTrack: { height: 8, borderRadius: 8, backgroundColor: '#12596A', overflow: 'hidden' },
    progressFill: { height: 8, borderRadius: 8, backgroundColor: colors.brand.turquoise },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    indexButton: { borderWidth: 1, borderColor: colors.brand.turquoise, borderRadius: 10,
      paddingVertical: 9, paddingHorizontal: 14 },
    indexButtonText: { color: colors.brand.turquoise, fontSize: 13, fontWeight: '800' },
    sectionStrip: { paddingVertical: 2 },
    sectionChip: { borderWidth: 1, borderColor: '#12596A', borderRadius: 20, paddingVertical: 8,
      paddingHorizontal: 13, marginRight: 8 },
    sectionChipActive: { backgroundColor: colors.brand.turquoise, borderColor: colors.brand.turquoise },
    sectionChipText: { color: '#D2ECED', fontSize: 13, fontWeight: '700' },
    sectionChipTextActive: { color: colors.brand.deepTeal },
    pageStrip: { paddingVertical: 2 },
    pageChip: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: '#12596A',
      alignItems: 'center', justifyContent: 'center', marginRight: 8 },
    pageChipActive: { backgroundColor: colors.brand.turquoise, borderColor: colors.brand.turquoise },
    pageChipText: { color: '#D2ECED', fontSize: 14, fontWeight: '800' },
    pageChipTextActive: { color: colors.brand.deepTeal },
    sectionCard: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
      borderRadius: 18, padding: 18, gap: 14 },
    sectionHeading: { color: theme.text, fontSize: 22, fontWeight: '800' },
    sectionCaption: { color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    field: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border,
      borderRadius: 14, padding: 15, gap: 10 },
    fieldLabel: { color: theme.text, fontSize: 16, fontWeight: '700', lineHeight: 24 },
    helper: { color: theme.textSecondary, fontSize: 13, lineHeight: 19 },
    input: { minHeight: 50, borderWidth: 1, borderColor: theme.border, borderRadius: 11,
      backgroundColor: theme.surface, color: theme.text, paddingHorizontal: 14, fontSize: 16 },
    option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48,
      borderWidth: 1, borderColor: theme.border, borderRadius: 11, paddingHorizontal: 13,
      backgroundColor: theme.surface },
    optionActive: { borderColor: theme.primary, borderWidth: 2, backgroundColor: theme.background },
    marker: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: theme.primary,
      alignItems: 'center', justifyContent: 'center' },
    markerActive: { backgroundColor: theme.primary },
    optionText: { color: theme.text, fontSize: 15, flex: 1, lineHeight: 21 },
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
}) {
  const { width } = useWindowDimensions();
  const budget = width >= 800 ? 5 : 3;
  const theme = useMemo(() => getThemeColors(scheme), [scheme]);
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const registration = mode === 'cadastro';
  const moduleCount = registration ? 1 : assessmentModules.length;
  const [cursor, setCursor] = useState<DemoCursor>({
    moduleIndex: registration ? 0 : startModuleIndex,
    sectionIndex: 0,
    pageIndex: 0,
  });
  const [indexOpen, setIndexOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const { moduleIndex, sectionIndex, pageIndex } = cursor;
  const currentModule = registration
    ? { ...assessmentModules[0], title: 'Novo paciente' }
    : assessmentModules[moduleIndex];
  const sections = useMemo(() => buildSections(currentModule.id), [currentModule.id]);
  const layouts = useMemo(() => buildLayout(sections, budget), [sections, budget]);
  const section = layouts[sectionIndex];
  const page = section.pages[pageIndex];
  const isDevelopment = developmentModules.has(currentModule.id);
  const progress = progressFor(cursor, layouts, moduleCount);
  const atStart = registration
    ? isFirstCursor(cursor)
    : cursor.moduleIndex === startModuleIndex && cursor.sectionIndex === 0 && cursor.pageIndex === 0;
  const atEnd = isLastCursor(cursor, layouts, moduleCount);

  function updateAnswer(id: string, value: DemoAnswerValue) {
    setFormError('');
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
    setCursor(current => nextCursor(current, layouts, moduleCount));
  }

  function goBack() {
    setCursor(current => previousCursor(current, layouts));
  }

  function selectSection(index: number) {
    setCursor(current => cursorForSection(current, index));
  }

  function goTo(module: number, targetSection: number) {
    setCursor(cursorForModuleSection(module, targetSection));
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
    if (field.kind === 'text') {
      const value = answers[field.id];
      return <>
        <Text style={styles.fieldLabel}>{field.label}</Text>
        <TextInput
          accessibilityLabel={field.label}
          style={styles.input}
          value={typeof value === 'string' ? value : ''}
          onChangeText={text => updateAnswer(field.id, text)}
          placeholder={field.placeholder}
          placeholderTextColor={theme.textSecondary}
          keyboardType={field.keyboard}
          autoCorrect={false}
          autoCapitalize={field.keyboard === 'numeric' ? 'none' : 'sentences'}
        />
        <Text style={styles.helper}>{field.helper}</Text>
      </>;
    }
    const value = answers[field.id];
    const selectedValues = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
    return <>
      <Text style={styles.fieldLabel}>{field.label}</Text>
      {field.options.map(option => {
        const selected = selectedValues.includes(option);
        return <TouchableOpacity
          key={option}
          accessibilityRole={field.kind === 'radio' ? 'radio' : 'checkbox'}
          accessibilityState={{ selected }}
          style={[styles.option, selected && styles.optionActive]}
          onPress={() => toggleOption(field, option)}
        >
          <View style={[styles.marker, selected && styles.markerActive]} />
          <Text style={styles.optionText}>{option}</Text>
        </TouchableOpacity>;
      })}
      <Text style={styles.helper}>{field.helper}</Text>
    </>;
  }

  return <View style={styles.container}>
    <View style={styles.header}>
      <Text style={styles.eyebrow}>
        {registration ? 'CADASTRO DO PACIENTE • SEM DADOS REAIS' : 'DEMONSTRAÇÃO INTERATIVA • SEM DADOS REAIS'}
      </Text>
      <Text style={styles.heading}>{currentModule.title}</Text>
      <Text style={styles.caption}>
        {registration
          ? 'Etapa 1 de 2 • responda nome e dados sociodemográficos antes de iniciar a avaliação'
          : `Módulo ${moduleIndex + 1} de ${assessmentModules.length} • Páginas ${currentModule.pages} do formulário original`}
      </Text>
      {!registration && patientName ? <Text style={styles.caption}>Paciente: {patientName}</Text> : null}
      <View style={styles.progressTrack} accessibilityLabel={`Progresso ${Math.round(progress)} por cento`}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.headerRow}>
        <Text style={styles.caption}>Seção {sectionIndex + 1} de {sections.length} • Quadro {pageIndex + 1} de {section.pages.length}</Text>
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
      {section.pages.length > 1 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pageStrip}>
        {section.pages.map((item, index) => <TouchableOpacity
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={`Quadro ${index + 1} de ${section.pages.length}`}
          accessibilityState={{ selected: index === pageIndex }}
          onPress={() => setCursor(current => ({ ...current, pageIndex: index }))}
          style={[styles.pageChip, index === pageIndex && styles.pageChipActive]}
        >
          <Text style={[styles.pageChipText, index === pageIndex && styles.pageChipTextActive]}>{index + 1}</Text>
        </TouchableOpacity>)}
      </ScrollView>}
    </View>

    <View style={styles.sectionCard}>
      <Text style={styles.sectionHeading}>{section.title}</Text>
      {section.caption ? <Text style={styles.sectionCaption}>{section.caption}</Text> : null}
      {section.development || isDevelopment ? <Text style={styles.development}>
        Módulo em desenvolvimento: o conteúdo original ainda não foi transcrito nesta interface. Nenhuma resposta é solicitada.
      </Text> : null}
      {page.fields.map(field => <View key={field.id} style={styles.field}>{renderField(field)}</View>)}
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
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: atEnd && !registration }}
        disabled={atEnd && !registration} onPress={goNext}
        style={[styles.footerButton, atEnd && !registration && styles.footerDisabled]}>
        <Text style={styles.footerText}>
          {registration && atEnd ? 'Começar avaliação' : 'Continuar'}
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

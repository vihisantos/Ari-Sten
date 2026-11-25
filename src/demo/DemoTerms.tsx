import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, getThemeColors, type ColorScheme } from '../theme/colors';
import { canFinishTerms } from './patient-flow';
import { demoResearchTerms } from './research-terms';

const statements = [
  'Esta demonstração não gera laudo, diagnóstico, escore nem prontuário.',
  'As respostas ficam apenas na memória e desaparecem ao fechar o aplicativo.',
  'Nenhum dado é enviado para banco, arquivo ou serviço externo.',
] as const;

/** Closing step shown after the last selected module. */
export function DemoTerms({
  scheme,
  patientName,
  onBack,
  onConfirm,
}: {
  scheme: ColorScheme;
  patientName?: string;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const [confirmations, setConfirmations] = useState<readonly [boolean, boolean]>([false, false]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const theme = useMemo(() => getThemeColors(scheme), [scheme]);
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const ready = canFinishTerms(confirmations);

  function toggle(index: 0 | 1) {
    setConfirmations(current => current.map((value, position) =>
      position === index ? !value : value) as [boolean, boolean]);
  }

  return <View style={styles.container}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar ao último módulo"
      onPress={onBack} style={styles.back}>
      <Ionicons name="arrow-back" size={18} color={theme.primary} importantForAccessibility="no" />
      <Text style={styles.backText}>Voltar ao último módulo</Text>
    </TouchableOpacity>

    <View style={styles.hero}>
      <View style={styles.heroIcon}>
        <Ionicons name="document-text-outline" size={24} color={colors.brand.turquoise} importantForAccessibility="no" />
      </View>
      <View style={styles.heroText}>
        <Text style={styles.eyebrow}>ETAPA FINAL</Text>
        <Text style={styles.heading}>Termos e encerramento</Text>
        <Text style={styles.description}>
          Confira as condições desta demonstração antes de concluir a avaliação de {patientName ?? 'este paciente'}.
        </Text>
      </View>
    </View>

    <View style={styles.card}>
      <Text style={styles.cardTitle}>O que esta avaliação não faz</Text>
      {statements.map(statement => <View key={statement} style={styles.statement}>
        <Ionicons name="checkmark-circle-outline" size={18} color={theme.primary} importantForAccessibility="no" />
        <Text style={styles.statementText}>{statement}</Text>
      </View>)}
    </View>

    <View style={styles.card}>
      <Text style={styles.cardTitle}>Documentos de referência</Text>
      <Text style={styles.statementText}>Prévia da transcrição original. Nenhum aceite, assinatura ou documento pessoal é coletado aqui. Na pesquisa real, o consentimento e o assentimento aplicável devem ser obtidos antes da coleta, conforme o protocolo aprovado. Confira os fac-símiles e a versão aprovada antes de usar.</Text>
      {demoResearchTerms.map(term => <View key={term.id} style={styles.documentCard}>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: expanded === term.id }}
          onPress={() => setExpanded(current => current === term.id ? null : term.id)} style={styles.documentHeader}>
          <Text style={styles.documentTitle}>{term.title}</Text>
          <Ionicons name={expanded === term.id ? 'chevron-up-outline' : 'chevron-down-outline'}
            size={22} color={theme.primary} importantForAccessibility="no" />
        </TouchableOpacity>
        {expanded === term.id ? term.pages.map(page => <View key={page.printedPage} style={styles.documentPage}>
          <Text style={styles.pageLabel}>Página impressa {page.printedPage} • PDF {page.pdfPage}</Text>
          <Text selectable style={styles.documentText}>{page.text}</Text>
        </View>) : null}
      </View>)}
    </View>

    <View style={styles.card}>
      <Text style={styles.cardTitle}>Confirmações</Text>
      <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: confirmations[0] }}
        onPress={() => toggle(0)} style={styles.checkboxRow}>
        <Ionicons name={confirmations[0] ? 'checkbox-outline' : 'square-outline'} size={22}
          color={theme.primary} importantForAccessibility="no" />
        <Text style={styles.checkboxText}>Entendi que não há laudo, escore nem registro clínico.</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: confirmations[1] }}
        onPress={() => toggle(1)} style={styles.checkboxRow}>
        <Ionicons name={confirmations[1] ? 'checkbox-outline' : 'square-outline'} size={22}
          color={theme.primary} importantForAccessibility="no" />
        <Text style={styles.checkboxText}>Confirmo que informei apenas dados fictícios nesta sessão.</Text>
      </TouchableOpacity>
    </View>

    <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: !ready }}
      disabled={!ready} onPress={onConfirm}
      style={[styles.finish, !ready && styles.finishDisabled]}>
      <Ionicons name="ribbon-outline" size={20} color={theme.primaryText} importantForAccessibility="no" />
      <Text style={styles.finishText}>Concluir avaliação</Text>
    </TouchableOpacity>
  </View>;
}

function makeStyles(theme: ReturnType<typeof getThemeColors>) {
  return StyleSheet.create({
    container: { gap: 20 },
    back: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', minHeight: 44 },
    backText: { color: theme.primary, fontSize: 14, fontWeight: '700' },
    hero: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
    heroIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.brand.deepTeal,
      alignItems: 'center', justifyContent: 'center' },
    heroText: { flex: 1, gap: 5 },
    eyebrow: { color: theme.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
    heading: { color: theme.text, fontSize: 24, fontWeight: '800' },
    description: { color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    card: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
      borderRadius: 18, padding: 18, gap: 14 },
    cardTitle: { color: theme.text, fontSize: 18, fontWeight: '800' },
    statement: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    statementText: { flex: 1, color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    documentCard: { borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 12, gap: 12 },
    documentHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
    documentTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: theme.primary },
    documentPage: { borderTopWidth: 1, borderColor: theme.border, paddingTop: 12, gap: 8 },
    pageLabel: { color: theme.textSecondary, fontSize: 12, fontWeight: '700' },
    documentText: { color: theme.text, fontSize: 15, lineHeight: 23 },
    checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, minHeight: 48 },
    checkboxText: { flex: 1, color: theme.text, fontSize: 14, lineHeight: 21 },
    finish: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
      backgroundColor: theme.primary, borderRadius: 12, minHeight: 54 },
    finishDisabled: { opacity: 0.45 },
    finishText: { color: theme.primaryText, fontSize: 16, fontWeight: '800' },
  });
}

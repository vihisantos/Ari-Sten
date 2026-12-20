import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, getThemeColors, type ColorScheme } from '../theme/colors';
import { demoModuleChoices } from './module-picker';

/** Module selection step between registration and the assessment itself. */
export function ModulePicker({
  scheme,
  patientName,
  onSelect,
  onBack,
  resumeLabel,
  onResume,
  moduleProgress = {},
}: {
  scheme: ColorScheme;
  patientName?: string;
  onSelect: (index: number) => void;
  onBack: () => void;
  /** Preenchido apenas quando existe avaliação em andamento nesta sessão. */
  resumeLabel?: string | null;
  onResume?: () => void;
  moduleProgress?: Record<string, number>;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 800;
  const theme = useMemo(() => getThemeColors(scheme), [scheme]);
  const styles = useMemo(() => makeStyles(theme, wide), [theme, wide]);

  return <View style={styles.container}>
    <View style={styles.intro}>
      <View style={styles.introIcon}>
        <Ionicons name="apps-outline" size={24} color={colors.brand.turquoise} importantForAccessibility="no" />
      </View>
      <View style={styles.introText}>
        <Text style={styles.heading}>Por onde vamos começar?</Text>
        <Text style={styles.description}>
          Escolha o módulo que deseja aplicar a {patientName ?? 'este paciente'}.
        </Text>
      </View>
    </View>

    {resumeLabel && onResume ? <View style={styles.resumeCard} accessibilityLabel="Avaliação em andamento">
      <Text style={styles.resumeChip}>EM ANDAMENTO</Text>
      <Text style={styles.resumeLabel}>Continuar avaliação</Text>
      <Text style={styles.resumeDetail}>{resumeLabel}</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar para a avaliação em andamento"
        onPress={onResume} style={styles.resumeButton}>
        <Text style={styles.resumeButtonText}>Voltar para a avaliação</Text>
      </TouchableOpacity>
    </View> : null}

    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar aos pacientes"
      onPress={onBack} style={styles.back}>
      <Ionicons name="arrow-back" size={18} color={theme.primary} importantForAccessibility="no" />
      <Text style={styles.backText}>Voltar aos pacientes</Text>
    </TouchableOpacity>

    <Text style={styles.progressHeading}>Progresso dos módulos deste paciente</Text>
    <View style={styles.grid}>
      {demoModuleChoices.map(choice => <TouchableOpacity
        key={choice.id}
        accessibilityRole="button"
        accessibilityLabel={`Começar no módulo ${choice.index + 1}: ${choice.title}`}
        onPress={() => onSelect(choice.index)}
        style={styles.card}
      >
        <View style={styles.cardTop}>
          <View style={styles.iconBubble}>
            <Ionicons name={choice.icon} size={22} color={colors.brand.turquoise} importantForAccessibility="no" />
          </View>
          <Text style={styles.index}>{String(choice.index + 1).padStart(2, '0')}</Text>
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>{choice.title}</Text>
        <Text style={styles.cardCaption} numberOfLines={2}>{choice.caption}</Text>
        <View style={styles.progressMeta}>
          <Text style={styles.progressStatus}>{(moduleProgress[choice.id] ?? 0) >= 100 ? 'Concluído' : (moduleProgress[choice.id] ?? 0) > 0 ? 'Em andamento' : 'Não iniciado'}</Text>
          <Text style={styles.progressPercent}>{Math.round(moduleProgress[choice.id] ?? 0)}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, moduleProgress[choice.id] ?? 0))}%` }]} />
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.pages}>{choice.pages}</Text>
          <Text style={styles.start}>Começar aqui</Text>
        </View>
        <Ionicons name="chevron-forward-outline" size={18} color={theme.primary}
          importantForAccessibility="no" />
      </TouchableOpacity>)}
    </View>

    <Text style={styles.note}>
      Não é necessário responder tudo de uma vez: os quadros já vêm separados e o progresso acompanha a sequência escolhida.
    </Text>
  </View>;
}

function makeStyles(theme: ReturnType<typeof getThemeColors>, wide: boolean) {
  return StyleSheet.create({
    container: { gap: 20 },
    intro: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
    introIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.brand.deepTeal,
      alignItems: 'center', justifyContent: 'center' },
    introText: { flex: 1, gap: 6 },
    heading: { color: theme.text, fontSize: wide ? 27 : 23, fontWeight: '800' },
    description: { color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    resumeCard: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
      borderRadius: 16, padding: 16, gap: 6 },
    resumeChip: { color: theme.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
    resumeLabel: { color: theme.text, fontSize: 18, fontWeight: '800' },
    resumeDetail: { color: theme.textSecondary, fontSize: 13, lineHeight: 19 },
    resumeButton: { alignSelf: 'flex-start', minHeight: 42, justifyContent: 'center',
      backgroundColor: theme.background, borderWidth: 1, borderColor: theme.primary,
      borderRadius: 11, paddingHorizontal: 14, marginTop: 4 },
    resumeButtonText: { color: theme.primary, fontSize: 14, fontWeight: '800' },
    back: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', minHeight: 44 },
    backText: { color: theme.primary, fontSize: 14, fontWeight: '700' },
    progressHeading: { color: theme.text, fontSize: 16, fontWeight: '800', marginBottom: -8 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    card: {
      width: wide ? '31%' : '47%',
      aspectRatio: 1,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 18,
      padding: wide ? 15 : 10,
      gap: wide ? 8 : 5,
      minHeight: 0,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    iconBubble: { width: wide ? 38 : 30, height: wide ? 38 : 30, borderRadius: 10, backgroundColor: theme.background,
      alignItems: 'center', justifyContent: 'center' },
    index: { color: theme.textSecondary, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
    cardTitle: { color: theme.text, fontSize: wide ? 16 : 13, fontWeight: '800', lineHeight: wide ? 20 : 16 },
    cardCaption: { color: theme.textSecondary, fontSize: wide ? 12 : 10, lineHeight: wide ? 17 : 13 },
    progressMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' },
    progressStatus: { color: theme.textSecondary, fontSize: wide ? 10 : 9, fontWeight: '700' },
    progressPercent: { color: theme.primary, fontSize: 10, fontWeight: '800' },
    progressTrack: { height: 6, borderRadius: 6, overflow: 'hidden', backgroundColor: theme.background },
    progressFill: { height: '100%', borderRadius: 6, backgroundColor: theme.primary },
    cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
    pages: { color: theme.textSecondary, fontSize: 9, fontWeight: '700' },
    start: { color: theme.primary, fontSize: 10, fontWeight: '800' },
    note: { color: theme.textSecondary, fontSize: 13, lineHeight: 20 },
  });
}

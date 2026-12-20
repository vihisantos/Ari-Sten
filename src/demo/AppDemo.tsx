import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WelcomeHero } from '../components/WelcomeHero';
import { colors, getThemeColors, type ColorScheme } from '../theme/colors';
import { DemoAssessment, buildSections } from './DemoAssessment';
import { DemoTerms } from './DemoTerms';
import { assessmentModules } from '../assessment/module-order';
import { buildLayout, type DemoCursor } from './assessment-flow';
import {
  clampScrollOffset,
  demoCursorAtModule,
  firstDemoCursor,
  resolveStrokes,
  withDrawing,
  describeProgress,
  type DemoDrawings,
  type ProgressDescription,
  type StrokeUpdate,
} from './assessment-progress';
import { ModulePicker } from './ModulePicker';
import {
  type DemoAnswers,
  type DemoHistoryEntry,
  type DemoPatientRecord,
} from './data';
import {
  demoNavigation,
  isAssessmentStage,
  isNavSelected,
  isProgressScreen,
  isScrollResumeTransition,
  profileReturnScreen,
  type DemoNavItem,
  type DemoScreen,
} from './navigation';
import { demoModuleChoices } from './module-picker';
import {
  canFinishPatient,
  nextPatientId,
  patientInitialsFromName,
  patientNameFromAnswers,
} from './patient-flow';

// React Native loads bundled static image assets through require().
// eslint-disable-next-line @typescript-eslint/no-require-imports
const originalMark = require('../../assets/branding/ari-sten-mark-original.png');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const demoAvatar = require('../../assets/branding/demo-avatar.png');

/** Sampled from Figma "Rectangle 1"; dark variants reuse the Ari Sten theme. */
const figmaPillLight = '#F0F0F0';
const figmaActiveLight = '#DBDBDB';

function makeStyles(
  theme: ReturnType<typeof getThemeColors>,
  scheme: ColorScheme,
  wide: boolean,
  compact: boolean,
  bottomInset: number,
) {
  const light = scheme === 'light';
  const pillBackground = light ? figmaPillLight : theme.surface;
  const pillActive = light ? figmaActiveLight : '#12596A';
  const iconColor = light ? '#000000' : theme.text;
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    shell: { flex: 1, flexDirection: wide ? 'row' : 'column' },
    sidebar: { width: 224, backgroundColor: colors.brand.deepTeal, paddingTop: 24, paddingHorizontal: 12 },
    sidebarBrand: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginBottom: 20 },
    brandLogo: { width: 48, height: 48 },
    brandName: { fontSize: 21, fontWeight: '800', color: colors.brand.white },
    brandCaption: { color: '#C6E4E6', fontSize: 10, letterSpacing: 1 },
    sidebarItem: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, minHeight: 48, justifyContent: 'center' },
    sidebarSelected: { backgroundColor: '#12596A' },
    sidebarLabel: { fontWeight: '600', color: colors.brand.white, fontSize: 16 },
    topbar: { minHeight: 88, paddingHorizontal: 22, paddingVertical: 15, backgroundColor: colors.brand.deepTeal,
      flexDirection: 'row', alignItems: 'center', gap: 14 },
    topLogo: { width: 52, height: 52 },
    topName: { fontSize: 23, fontWeight: '800', color: colors.brand.white },
    topCaption: { fontSize: 11, letterSpacing: 1.2, color: '#D2ECED' },
    topbarActions: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 10 },
    themeToggle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(255,255,255,0.16)' },
    profileAvatar: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: colors.brand.turquoise },
    profileAvatarButton: { borderRadius: 21 },
    profileBack: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', minHeight: 44,
      paddingHorizontal: 8, borderRadius: 10 },
    profileBackText: { color: theme.primary, fontSize: 16, fontWeight: '700' },
    profileAvatarLarge: { width: 88, height: 88, borderRadius: 44, alignSelf: 'center',
      borderWidth: 3, borderColor: colors.brand.turquoise },
    content: { flex: 1 },
    // Extra bottom room keeps forms and Voltar/Continuar clear of the floating pill.
    scroll: { padding: wide ? 32 : 20, paddingBottom: wide ? 48 : 140, gap: wide ? 28 : 24, maxWidth: 1040,
      width: '100%', alignSelf: 'center' },
    heading: { color: theme.text, fontSize: wide ? 33 : 30, fontWeight: '800' },
    description: { color: theme.textSecondary, fontSize: 16, lineHeight: 24 },
    card: { backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border,
      padding: wide ? 23 : 19, gap: 14 },
    title: { color: theme.text, fontSize: 22, fontWeight: '800' },
    paragraph: { color: theme.textSecondary, fontSize: 15, lineHeight: 23 },
    button: { backgroundColor: theme.primary, borderRadius: 12, minHeight: 52, justifyContent: 'center',
      alignItems: 'center', flexDirection: 'row', gap: 9, paddingHorizontal: 20, alignSelf: 'flex-start' },
    buttonText: { color: theme.primaryText, fontSize: 15, fontWeight: '700' },
    secondaryButton: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1,
      borderRadius: 12, padding: 17, flex: 1, minHeight: 80 },
    secondaryTitle: { color: theme.text, fontSize: 18, fontWeight: '700' },
    secondaryText: { color: theme.textSecondary, marginTop: 5 },
    quickLinks: { flexDirection: wide ? 'row' : 'column', gap: 12 },
    kicker: { color: theme.textSecondary, fontSize: 13, fontWeight: '700', letterSpacing: 1.2 },
    note: { color: theme.textSecondary, fontSize: 13, marginTop: 6, lineHeight: 20 },
    stageChip: { color: theme.primary, fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
    warning: { color: theme.error, fontSize: 14, lineHeight: 21 },
    patientRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
    patientDetails: { flex: 1, gap: 9 },
    patientProgress: { borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 12, gap: 9 },
    patientProgressTitle: { color: theme.text, fontSize: 14, fontWeight: '800' },
    patientProgressRow: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 40 },
    patientProgressText: { flex: 1, gap: 5 },
    patientProgressName: { color: theme.text, fontSize: 12, fontWeight: '700' },
    patientProgressTrack: { height: 5, borderRadius: 5, overflow: 'hidden', backgroundColor: theme.background },
    patientProgressFill: { height: '100%', borderRadius: 5, backgroundColor: theme.primary },
    patientProgressPercent: { color: theme.primary, fontSize: 11, fontWeight: '800', width: 34, textAlign: 'right' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brand.darkTeal,
      alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: colors.brand.white, fontSize: 15, fontWeight: '800' },
    recordName: { color: theme.text, fontSize: 18, fontWeight: '700' },
    meta: { color: theme.textSecondary, fontSize: 13, lineHeight: 20 },
    // Floating pill navbar: Figma capsule + soft 4px/25% drop shadow, above safe area.
    bottomNav: {
      position: 'absolute',
      left: 12,
      right: 12,
      // SafeAreaView already insets iOS; adding it again would lift the pill.
      bottom: Platform.OS === 'ios' ? 4 : bottomInset + 4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: pillBackground,
      borderRadius: 999,
      paddingHorizontal: 4,
      paddingVertical: 5,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 2,
      elevation: 6,
    },
    navItem: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 18 },
    navIconWrap: { width: 40, height: 36, alignItems: 'center', justifyContent: 'center' },
    // Halo is a separate layer behind the glyph so the icon is never covered.
    navIconHalo: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      borderRadius: 18,
      backgroundColor: pillActive,
      shadowColor: '#000000',
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 2,
      elevation: 2,
    },
    navIcon: { color: iconColor, zIndex: 1 },
    // Labels are always rendered; fontSize adapts without clipping on narrow phones.
    navLabel: {
      color: theme.textSecondary,
      fontSize: compact ? 9 : 10,
      fontWeight: '600',
      textAlign: 'center',
      width: '100%',
    },
    navLabelActive: { color: theme.primary, fontWeight: '800' },
  });
}

type DemoStyles = ReturnType<typeof makeStyles>;

interface NavButtonProps {
  id: DemoScreen;
  label: string;
  selected: boolean;
  onPress: (id: DemoScreen) => void;
  styles: DemoStyles;
}

/** Module scope: sidebar buttons never change component identity. */
function NavButton({ id, label, selected, onPress, styles }: NavButtonProps) {
  return <TouchableOpacity
    accessibilityRole="button"
    accessibilityState={{ selected }}
    onPress={() => onPress(id)}
    style={[styles.sidebarItem, selected && styles.sidebarSelected]}
  >
    <Text style={styles.sidebarLabel}>{label}</Text>
  </TouchableOpacity>;
}

interface DemoNavItemProps {
  item: DemoNavItem;
  selected: boolean;
  compact: boolean;
  onPress: (id: DemoScreen) => void;
  styles: DemoStyles;
}

/** Pill tab: icon + permanently visible label + soft circular active highlight. */
function DemoNavItemButton({ item, selected, compact, onPress, styles }: DemoNavItemProps) {
  return <TouchableOpacity
    accessibilityRole="tab"
    accessibilityLabel={item.label}
    accessibilityState={{ selected }}
    hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
    onPress={() => onPress(item.id)}
    style={styles.navItem}
  >
    <View style={styles.navIconWrap}>
      {selected ? <View style={styles.navIconHalo} /> : null}
      <Ionicons
        name={item.icon}
        size={compact ? 21 : 23}
        style={styles.navIcon}
        importantForAccessibility="no"
      />
    </View>
    <Text
      style={[styles.navLabel, selected && styles.navLabelActive]}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.85}
      importantForAccessibility="no"
    >
      {item.label}
    </Text>
  </TouchableOpacity>;
}

interface QuickLinkProps {
  id: DemoScreen;
  title: string;
  caption: string;
  onPress: (id: DemoScreen) => void;
  styles: DemoStyles;
}

function QuickLink({ id, title, caption, onPress, styles }: QuickLinkProps) {
  return <TouchableOpacity accessibilityRole="button" onPress={() => onPress(id)} style={styles.secondaryButton}>
    <Text style={styles.secondaryTitle}>{title}</Text>
    <Text style={styles.secondaryText}>{caption}</Text>
  </TouchableOpacity>;
}

interface ContentProps {
  screen: DemoScreen;
  scheme: ColorScheme;
  styles: DemoStyles;
  answers: DemoAnswers;
  setAnswers: React.Dispatch<React.SetStateAction<DemoAnswers>>;
  setScreen: (screen: DemoScreen) => void;
  setOverride: React.Dispatch<React.SetStateAction<'light' | 'dark' | null>>;
  setDrawingActive: React.Dispatch<React.SetStateAction<boolean>>;
  patients: DemoPatientRecord[];
  history: DemoHistoryEntry[];
  currentPatient: DemoPatientRecord | null;
  assessmentKey: number;
  assessmentStartModule: number;
  assessmentDone: boolean;
  moduleProgress: Record<string, number>;
  cursor: DemoCursor;
  onCursorChange: React.Dispatch<React.SetStateAction<DemoCursor>>;
  drawings: DemoDrawings;
  onDrawingChange: (key: string, update: StrokeUpdate) => void;
  inProgress: boolean;
  progressInfo: ProgressDescription | null;
  onResumeAssessment: () => void;
  onResumeFromPicker: () => void;
  onOpenModulePicker: () => void;
  onBack: () => void;
  onNewPatient: () => void;
  onCancelRegistration: () => void;
  onFinishRegistration: (answers: DemoAnswers) => void;
  onChooseModule: (index: number) => void;
  onAssessmentComplete: () => void;
  onFinishAssessment: () => void;
  onRestartAssessment: () => void;
}

/**
 * Stable element type across answer updates: typing in a TextInput only updates
 * props, so focus and the on-screen keyboard are preserved.
 */
function Content({
  screen,
  scheme,
  styles,
  answers,
  setAnswers,
  setScreen,
  setOverride,
  setDrawingActive,
  patients,
  history,
  currentPatient,
  assessmentKey,
  assessmentStartModule,
  assessmentDone,
  moduleProgress,
  cursor,
  onCursorChange,
  drawings,
  onDrawingChange,
  inProgress,
  progressInfo,
  onResumeAssessment,
  onResumeFromPicker,
  onOpenModulePicker,
  onBack,
  onNewPatient,
  onCancelRegistration,
  onFinishRegistration,
  onChooseModule,
  onAssessmentComplete,
  onFinishAssessment,
  onRestartAssessment,
}: ContentProps) {
  const theme = getThemeColors(scheme);
  if (screen === 'inicio') {
    return <>
      <Text style={styles.heading}>Início</Text>
      <Text style={styles.description}>Organize as etapas da avaliação em uma interface simples e objetiva.</Text>
      <WelcomeHero scheme={scheme} onStart={onNewPatient} />
      <Text style={styles.kicker}>ACESSO RÁPIDO</Text>
      <View style={styles.quickLinks}>
        <QuickLink id="pacientes" title="Pacientes" caption="Cadastrar novo paciente →" onPress={setScreen} styles={styles} />
        <QuickLink id="avaliacoes" title="Avaliações" caption="Continuar os 12 módulos →" onPress={setScreen} styles={styles} />
        <QuickLink id="historico" title="Histórico" caption="Acompanhar atividades recentes →" onPress={setScreen} styles={styles} />
      </View>
    </>;
  }
  if (screen === 'pacientes') {
    return <>
      <Text style={styles.heading}>Pacientes</Text>
      <Text style={styles.description}>Cadastre pacientes e organize as avaliações durante esta sessão.</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Novo paciente" onPress={onNewPatient} style={styles.button}>
        <Ionicons name="add" size={20} color={theme.primaryText} />
        <Text style={styles.buttonText}>Novo paciente</Text>
      </TouchableOpacity>
      {patients.length === 0 ? <View style={styles.card}>
        <Text style={styles.title}>Nenhum paciente cadastrado</Text>
        <Text style={styles.paragraph}>Toque em Novo paciente para informar o nome e os dados sociodemográficos antes de começar.</Text>
      </View> : null}
      {patients.map(patient => <View key={patient.id} style={styles.card}>
        <View style={styles.patientRow}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{patient.initials}</Text></View>
          <View style={styles.patientDetails}>
            <Text style={styles.recordName}>{patient.name}</Text>
            <Text style={styles.meta}>{patient.draft
              ? 'Rascunho • os dados aparecem no cartão do paciente enquanto são preenchidos.'
              : 'Cadastro concluído nesta sessão.'}</Text>
            <Text style={styles.stageChip}>
              {patient.draft ? 'CARTÃO ATUALIZANDO'
                : assessmentDone && currentPatient?.id === patient.id
                  ? 'AVALIAÇÃO CONCLUÍDA'
                  : currentPatient?.id === patient.id ? 'AVALIAÇÃO ATUAL' : 'PRONTO PARA AVALIAR'}
            </Text>
          </View>
        </View>
        {currentPatient?.id === patient.id && !patient.draft ? <View style={styles.patientProgress}>
          <Text style={styles.patientProgressTitle}>Módulos não completos</Text>
          {demoModuleChoices.filter(choice => (moduleProgress[choice.id] ?? 0) < 100).map(choice => (
            <TouchableOpacity key={choice.id} accessibilityRole="button"
              accessibilityLabel={`Continuar módulo ${choice.title}, ${moduleProgress[choice.id] ?? 0}% concluído`}
              onPress={() => onChooseModule(choice.index)} style={styles.patientProgressRow}>
              <View style={styles.patientProgressText}>
                <Text style={styles.patientProgressName}>{choice.title}</Text>
                <View style={styles.patientProgressTrack}>
                  <View style={[styles.patientProgressFill, { width: `${moduleProgress[choice.id] ?? 0}%` }]} />
                </View>
              </View>
              <Text style={styles.patientProgressPercent}>{Math.round(moduleProgress[choice.id] ?? 0)}%</Text>
              <Ionicons name="chevron-forward-outline" size={17} color={theme.primary} />
            </TouchableOpacity>
          ))}
          {demoModuleChoices.every(choice => (moduleProgress[choice.id] ?? 0) >= 100)
            ? <Text style={styles.meta}>Todos os módulos foram concluídos nesta sessão.</Text>
            : null}
        </View> : null}
      </View>)}
    </>;
  }
  if (screen === 'novo-paciente') {
    return <>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Cancelar cadastro"
        onPress={onCancelRegistration} style={styles.profileBack}>
        <Ionicons name="arrow-back" size={20} color={theme.primary} />
        <Text style={styles.profileBackText}>Cancelar cadastro</Text>
      </TouchableOpacity>
      <DemoAssessment
        scheme={scheme}
        answers={answers}
        onAnswersChange={setAnswers}
        mode="cadastro"
        cursor={cursor}
        onCursorChange={onCursorChange}
        drawings={drawings}
        onDrawingChange={onDrawingChange}
        onFinish={onFinishRegistration}
        onCancel={onCancelRegistration}
      />
    </>;
  }
  if (screen === 'escolher-modulo') {
    return <ModulePicker
      scheme={scheme}
      patientName={currentPatient?.name}
      onSelect={onChooseModule}
      onBack={() => setScreen('pacientes')}
      moduleProgress={moduleProgress}
      resumeLabel={inProgress ? progressInfo?.label ?? null : null}
      onResume={inProgress ? onResumeFromPicker : undefined}
    />;
  }
  if (screen === 'avaliacoes') {
    if (assessmentDone) {
      return <>
        <View style={styles.card}>
          <Text style={styles.stageChip}>AVALIAÇÃO CONCLUÍDA</Text>
          <Text style={styles.title}>Tudo pronto por aqui</Text>
          <Text style={styles.paragraph}>
            A etapa foi concluída para {currentPatient?.name ?? 'o paciente'}. O registro permanece disponível durante esta sessão.
          </Text>
          <TouchableOpacity accessibilityRole="button" onPress={onRestartAssessment} style={styles.button}>
            <Ionicons name="refresh-outline" size={19} color={theme.primaryText} />
            <Text style={styles.buttonText}>Refazer avaliação</Text>
          </TouchableOpacity>
        </View>
      </>;
    }
    if (!inProgress) {
      return <>
        <Text style={styles.stageChip}>AVALIAÇÕES • SESSÃO ATUAL</Text>
        <View style={styles.card}>
          <Text style={styles.title}>Nenhuma avaliação em andamento</Text>
          <Text style={styles.paragraph}>
            {currentPatient
              ? `O cadastro de ${currentPatient.name} está pronto. Escolha por qual módulo a avaliação deve começar.`
              : 'Cadastre um paciente para iniciar uma avaliação nesta sessão.'}
          </Text>
          <TouchableOpacity accessibilityRole="button"
            onPress={currentPatient ? onOpenModulePicker : onNewPatient} style={styles.button}>
            <Text style={styles.buttonText}>{currentPatient ? 'Escolher módulo' : 'Novo paciente'}</Text>
          </TouchableOpacity>
        </View>
      </>;
    }
    return <>
      <Text style={styles.stageChip}>12 MÓDULOS • FORMULÁRIOS INTERATIVOS</Text>
      <View style={styles.card} accessibilityLabel="Retomar avaliação em andamento">
        <Text style={styles.stageChip}>EM ANDAMENTO</Text>
        <Text style={styles.title}>Continuar avaliação</Text>
        <Text style={styles.paragraph}>{progressInfo?.label ?? 'Módulo inicial'}</Text>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Ir para o quadro atual"
          onPress={onResumeAssessment} style={styles.button}>
          <Ionicons name="locate-outline" size={19} color={theme.primaryText} />
          <Text style={styles.buttonText}>Ir para o quadro atual</Text>
        </TouchableOpacity>
      </View>
      <DemoAssessment
        key={`avaliacao-${assessmentKey}`}
        scheme={scheme}
        answers={answers}
        onAnswersChange={setAnswers}
        startModuleIndex={assessmentStartModule}
        patientName={currentPatient?.name}
        cursor={cursor}
        onCursorChange={onCursorChange}
        drawings={drawings}
        onDrawingChange={onDrawingChange}
        onComplete={onAssessmentComplete}
        onDrawingFocusChange={setDrawingActive}
      />
    </>;
  }
  if (screen === 'termos') {
    return <DemoTerms
      scheme={scheme}
      patientName={currentPatient?.name}
      onBack={() => setScreen('avaliacoes')}
      onConfirm={onFinishAssessment}
    />;
  }
  if (screen === 'historico') {
    return <>
      <Text style={styles.heading}>Histórico</Text>
      <Text style={styles.description}>Consulte as atividades registradas durante esta sessão.</Text>
      {history.length === 0 ? <View style={styles.card}>
        <Text style={styles.title}>Nenhuma atividade ainda</Text>
        <Text style={styles.paragraph}>As atividades desta sessão aparecerão aqui.</Text>
      </View> : null}
      {history.map(entry => <View key={entry.id} style={styles.card}>
        <Text style={styles.recordName}>{entry.module}</Text>
        <Text style={styles.meta}>{entry.patient} • {entry.when}</Text>
        <Text style={styles.stageChip}>{entry.state}</Text>
      </View>)}
    </>;
  }
  if (screen === 'perfil') {
    return <>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Voltar" onPress={onBack} style={styles.profileBack}>
        <Ionicons name="arrow-back" size={20} color={theme.primary} />
        <Text style={styles.profileBackText}>Voltar</Text>
      </TouchableOpacity>
      <View style={styles.card}>
        <Image source={demoAvatar} accessibilityLabel="Foto de perfil do professor" style={styles.profileAvatarLarge} />
        <Text style={styles.heading}>Professor responsável</Text>
        <Text style={styles.stageChip}>FISIOTERAPEUTA</Text>
        
      </View>
    </>;
  }
  return <>
    <Text style={styles.heading}>Ajustes</Text>
    <Text style={styles.description}>Personalize a experiência de uso.</Text>
    <View style={styles.card}>
      <Text style={styles.title}>Aparência</Text>
      <Text style={styles.paragraph}>Tema atual: {scheme === 'dark' ? 'escuro' : 'claro'}.</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.button}
        onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}>
        <Text style={styles.buttonText}>Alternar para tema {scheme === 'dark' ? 'claro' : 'escuro'}</Text>
      </TouchableOpacity>
    </View>
    <View style={styles.card}>
      <Text style={styles.title}>Backup e restauração</Text>
      <Text style={styles.paragraph}>A exportação e a restauração ainda não estão disponíveis.</Text>
      <View style={styles.quickLinks}>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
          style={[styles.secondaryButton, { opacity: 0.5 }]}>
          <Text style={styles.secondaryTitle}>Exportar backup (indisponível)</Text>
          <Text style={styles.secondaryText}>Indisponível no momento</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
          style={[styles.secondaryButton, { opacity: 0.5 }]}>
          <Text style={styles.secondaryTitle}>Restaurar backup (indisponível)</Text>
          <Text style={styles.secondaryText}>Disponível em uma próxima atualização</Text>
        </TouchableOpacity>
      </View>
    </View>
  </>;
}

/**
 * Expo Go-only visual demo. Reuses the clinical shell language and shared
 * preview components, but mounts no clinical repository, database or native
 * plugin. Every record shown here comes from ./data.ts.
 */
export function AppDemo() {
  return <SafeAreaProvider><DemoShell /></SafeAreaProvider>;
}

function DemoShell() {
  const systemScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const [screen, setScreen] = useState<DemoScreen>('inicio');
  const [profileReturn, setProfileReturn] = useState<DemoScreen>('inicio');
  const [answers, setAnswers] = useState<DemoAnswers>({});
  const [patients, setPatients] = useState<DemoPatientRecord[]>([]);
  const [history, setHistory] = useState<DemoHistoryEntry[]>([]);
  const [currentPatient, setCurrentPatient] = useState<DemoPatientRecord | null>(null);
  const [assessmentKey, setAssessmentKey] = useState(0);
  const [assessmentStartModule, setAssessmentStartModule] = useState(0);
  const [assessmentDone, setAssessmentDone] = useState(false);
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [drawingActive, setDrawingActive] = useState(false);
  // O cursor e os traços ficam na sessão: trocar de aba desmonta o formulário,
  // mas não pode fazer a avaliação voltar ao começo.
  const [registrationCursor, setRegistrationCursor] = useState<DemoCursor>(firstDemoCursor);
  const [assessmentCursor, setAssessmentCursor] = useState<DemoCursor>(firstDemoCursor);
  const [moduleCursors, setModuleCursors] = useState<Record<number, DemoCursor>>({});
  const [completedModules, setCompletedModules] = useState<number[]>([]);
  const [drawings, setDrawings] = useState<DemoDrawings>({});
  const scrollRef = useRef<ScrollViewInstance>(null);
  const savedScrollY = useRef(0);
  const pendingScrollRestore = useRef(false);
  const previousScreen = useRef<DemoScreen>(screen);
  const contentHeight = useRef(0);
  const viewportHeight = useRef(0);
  const activeCursor = screen === 'novo-paciente' ? registrationCursor : assessmentCursor;
  const lastActiveCursor = useRef(activeCursor);
  const wide = width >= 800;
  const budget = wide ? 5 : 3;
  const inProgress = Boolean(currentPatient && assessmentStarted && !assessmentDone);
  const moduleProgress = useMemo(() => Object.fromEntries(demoModuleChoices.map(choice => {
    const saved = moduleCursors[choice.index] ?? (assessmentCursor.moduleIndex === choice.index ? assessmentCursor : demoCursorAtModule(choice.index));
    const layouts = buildLayout(buildSections(choice.id), budget);
    const frameCount = layouts.reduce((total, section) => total + section.pages.length, 0);
    const frameIndex = layouts.slice(0, saved.sectionIndex)
      .reduce((total, section) => total + section.pages.length, 0) + saved.pageIndex;
    const started = Object.prototype.hasOwnProperty.call(moduleCursors, choice.index);
    const percentage = completedModules.includes(choice.index)
      ? 100
      : Math.min(99, Math.max(started ? 1 : 0,
        frameCount <= 1 ? 0 : Math.round((frameIndex / (frameCount - 1)) * 100)));
    return [choice.id, percentage];
  })), [assessmentCursor, moduleCursors, completedModules, budget]);
  const progressInfo = useMemo(() => {
    const module = assessmentModules[assessmentCursor.moduleIndex];
    if (!module) return null;
    return describeProgress(module.title, buildLayout(buildSections(module.id), budget), assessmentCursor);
  }, [assessmentCursor, budget]);
  const scheme = override ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = useMemo(() => getThemeColors(scheme), [scheme]);
  const compact = width < 360;
  const styles = useMemo(
    () => makeStyles(theme, scheme, wide, compact, bottomInset),
    [theme, scheme, wide, compact, bottomInset],
  );
  const fade = useRef(new Animated.Value(1)).current;
  const draftPatientId = useRef<string | null>(null);
  const selectedScreen: DemoScreen = screen === 'novo-paciente'
    ? 'pacientes'
    : isAssessmentStage(screen) ? 'avaliacoes' : screen;

  useEffect(() => {
    fade.setValue(0.72);
    Animated.timing(fade, { toValue: 1, duration: 160, useNativeDriver: true }).start();
  }, [screen, fade]);

  // useLayoutEffect roda antes dos eventos de layout: a nova tela é marcada
  // como "a restaurar" antes de qualquer medição do ScrollView.
  useLayoutEffect(() => {
    if (isScrollResumeTransition(previousScreen.current, screen)) {
      pendingScrollRestore.current = true;
      contentHeight.current = 0;
      viewportHeight.current = 0;
    }
    previousScreen.current = screen;
  }, [screen]);

  // Avanço/volta normal troca o cursor: esse caso deve ir ao topo, não restaurar.
  useLayoutEffect(() => {
    if (lastActiveCursor.current === activeCursor) return;
    lastActiveCursor.current = activeCursor;
    if (!isProgressScreen(screen) || pendingScrollRestore.current) return;
    savedScrollY.current = 0;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [activeCursor, screen]);

  /**
   * O cartão do paciente "salva" em memória no momento em que o nome aparece.
   * O mesmo rascunho é atualizado a cada resposta; nada sai desta sessão.
   */
  useEffect(() => {
    const name = patientNameFromAnswers(answers);
    if (!name) return;
    const id = draftPatientId.current ?? nextPatientId(patients.length);
    draftPatientId.current = id;
    const record: DemoPatientRecord = {
      id,
      name,
      initials: patientInitialsFromName(name),
      answers,
      draft: screen === 'novo-paciente',
    };
    setCurrentPatient(current => current?.id === id ? { ...current, ...record } : record);
    setPatients(current => current.some(patient => patient.id === id)
      ? current.map(patient => patient.id === id ? record : patient)
      : [...current, record]);
  }, [answers, patients.length, screen]);

  function resetScroll() {
    savedScrollY.current = 0;
    pendingScrollRestore.current = false;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (isProgressScreen(screen)) savedScrollY.current = event.nativeEvent.contentOffset.y;
  }

  function handleViewportLayout(event: LayoutChangeEvent) {
    viewportHeight.current = event.nativeEvent.layout.height;
    tryRestoreScroll();
  }

  function handleContentLayout(event: LayoutChangeEvent) {
    contentHeight.current = Math.max(contentHeight.current, event.nativeEvent.layout.height);
    tryRestoreScroll();
  }

  function handleContentSizeChange(_width: number, height: number) {
    contentHeight.current = height;
    tryRestoreScroll();
  }

  function tryRestoreScroll() {
    if (!pendingScrollRestore.current || !isProgressScreen(screen)) return;
    const y = clampScrollOffset(savedScrollY.current, contentHeight.current, viewportHeight.current);
    if (y === null) return;
    pendingScrollRestore.current = false;
    // Um frame extra deixa o ScrollView aplicar o tamanho recém-medido.
    requestAnimationFrame(() => {
      if (isProgressScreen(screen)) scrollRef.current?.scrollTo({ y, animated: false });
    });
  }

  function resumeAssessment() {
    pendingScrollRestore.current = true;
    tryRestoreScroll();
  }

  function resumeFromPicker() {
    pendingScrollRestore.current = true;
    contentHeight.current = 0;
    viewportHeight.current = 0;
    setScreen('avaliacoes');
  }

  function updateDrawing(key: string, update: StrokeUpdate) {
    setDrawings(current => withDrawing(
      current,
      key,
      resolveStrokes(current[key] ?? [], update),
    ));
  }

  function openProfile() {
    setProfileReturn(profileReturnScreen(screen));
    setScreen('perfil');
  }

  function openNewPatient() {
    draftPatientId.current = null;
    setAnswers({});
    setCurrentPatient(null);
    setAssessmentStartModule(0);
    setAssessmentKey(key => key + 1);
    setAssessmentDone(false);
    setRegistrationCursor(firstDemoCursor);
    setAssessmentCursor(firstDemoCursor);
    setModuleCursors({});
    setCompletedModules([]);
    setDrawings({});
    setAssessmentStarted(false);
    resetScroll();
    setScreen('novo-paciente');
  }

  function cancelRegistration() {
    setAnswers({});
    setRegistrationCursor(firstDemoCursor);
    resetScroll();
    setScreen('pacientes');
  }

  function finishRegistration(finishedAnswers: DemoAnswers) {
    if (!canFinishPatient(finishedAnswers)) return;
    const name = patientNameFromAnswers(finishedAnswers);
    // Revisiting the registration from the module picker reuses the same local
    // record instead of creating a duplicate patient.
    const existing = currentPatient?.name === name ? currentPatient : null;
    const record: DemoPatientRecord = existing ?? {
      id: nextPatientId(patients.length),
      name,
      initials: patientInitialsFromName(name),
      answers: finishedAnswers,
    };
    if (!existing) setPatients(current => [...current, record]);
    setCurrentPatient(record);
    setHistory(current => [{
      id: `historico-${record.id}`,
      patient: record.name,
      module: 'Cadastro concluído',
      when: 'Nesta sessão',
      state: 'Escolha o primeiro módulo',
    }, ...current.filter(entry => entry.id !== `historico-${record.id}`)]);
    setAnswers(finishedAnswers);
    setAssessmentStartModule(0);
    setAssessmentCursor(firstDemoCursor);
    setModuleCursors({});
    setCompletedModules([]);
    setDrawings({});
    setAssessmentDone(false);
    setAssessmentStarted(false);
    setAssessmentKey(key => key + 1);
    resetScroll();
    setScreen('escolher-modulo');
  }

  function updateAssessmentCursor(update: React.SetStateAction<DemoCursor>) {
    const next = typeof update === 'function' ? update(assessmentCursor) : update;
    const currentModule = demoModuleChoices[assessmentCursor.moduleIndex];
    if (currentModule && next.moduleIndex === assessmentCursor.moduleIndex + 1) {
      const currentLayouts = buildLayout(buildSections(currentModule.id), budget);
      const lastSection = currentLayouts[currentLayouts.length - 1];
      const wasAtModuleEnd = assessmentCursor.sectionIndex === currentLayouts.length - 1
        && assessmentCursor.pageIndex === (lastSection?.pages.length ?? 1) - 1;
      if (wasAtModuleEnd) {
        setCompletedModules(completed => completed.includes(assessmentCursor.moduleIndex)
          ? completed
          : [...completed, assessmentCursor.moduleIndex]);
      }
    }
    setAssessmentCursor(next);
    setModuleCursors(saved => ({ ...saved, [next.moduleIndex]: next }));
  }

  function chooseModule(index: number) {
    if (!currentPatient) return;
    const choice = demoModuleChoices[index];
    if (!choice) return;
    const entryId = `avaliacao-${currentPatient.id}`;
    const resumeCursor = moduleCursors[index] ?? demoCursorAtModule(index);
    setAssessmentStartModule(index);
    setAssessmentCursor(resumeCursor);
    setModuleCursors(saved => ({ ...saved, [index]: resumeCursor }));
    setCompletedModules(completed => completed.filter(moduleIndex => moduleIndex !== index));
    setDrawings({});
    setAssessmentDone(false);
    setAssessmentStarted(true);
    setAssessmentKey(key => key + 1);
    resetScroll();
    setHistory(current => [{
      id: entryId,
      patient: currentPatient.name,
      module: `Avaliação • ${choice.title}`,
      when: 'Nesta sessão',
      state: 'Em andamento',
    }, ...current.filter(entry => entry.id !== entryId)]);
    setScreen('avaliacoes');
  }

  function assessmentComplete() {
    setScreen('termos');
  }

  function finishAssessment() {
    if (!currentPatient) return;
    const entryId = `avaliacao-${currentPatient.id}`;
    setHistory(current => current.map(entry => entry.id === entryId
      ? { ...entry, state: 'Concluída • termos aceitos' }
      : entry));
    setAssessmentDone(true);
    setAssessmentStarted(false);
    setScreen('historico');
  }

  function restartAssessment() {
    setAssessmentDone(false);
    setAssessmentStarted(false);
    setAssessmentCursor(demoCursorAtModule(assessmentStartModule));
    setModuleCursors({});
    setCompletedModules([]);
    setDrawings({});
    resetScroll();
    setScreen('escolher-modulo');
  }

  return <SafeAreaView style={styles.root}>
    <StatusBar barStyle="light-content" />
    <View style={styles.shell}>
      {wide ? <View style={styles.sidebar}>
        <View style={styles.sidebarBrand}>
          <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.brandLogo} />
          <View><Text style={styles.brandName}>Ari Sten</Text><Text style={styles.brandCaption}>AVALIAÇÃO CLÍNICA</Text></View>
        </View>
        {demoNavigation.map(item => <NavButton key={item.id} {...item}
          selected={isNavSelected(selectedScreen, item.id)} onPress={setScreen} styles={styles} />)}
      </View> : null}
      <View style={styles.content}>
        {!wide && <View style={styles.topbar}>
          <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.topLogo} />
          <View>
            <Text style={styles.topName}>Ari Sten</Text>
            <Text style={styles.topCaption}>AVALIAÇÃO FISIOTERAPÊUTICA</Text>
          </View>
          <View style={styles.topbarActions}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={scheme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
              onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}
              style={styles.themeToggle}
            >
              <Ionicons name={scheme === 'dark' ? 'sunny' : 'moon'} size={20} color={colors.brand.white} />
            </TouchableOpacity>
            {/* Generic offline avatar; an uploaded professor photo can replace this source. */}
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Abrir perfil do professor"
              onPress={openProfile} style={styles.profileAvatarButton}>
              <Image source={demoAvatar} accessibilityLabel="Foto de perfil genérica do professor" style={styles.profileAvatar} />
            </TouchableOpacity>
          </View>
        </View>}
        <ScrollView ref={scrollRef} onScroll={handleScroll} scrollEventThrottle={16}
          onLayout={handleViewportLayout} onContentSizeChange={handleContentSizeChange}
          contentContainerStyle={styles.scroll} scrollEnabled={!drawingActive}>
          <Animated.View style={{ opacity: fade, gap: wide ? 22 : 18 }} onLayout={handleContentLayout}>
            <Content screen={screen} scheme={scheme} styles={styles} answers={answers}
              setAnswers={setAnswers} setScreen={setScreen} setOverride={setOverride}
              setDrawingActive={setDrawingActive}
              patients={patients} history={history} currentPatient={currentPatient}
              assessmentKey={assessmentKey} assessmentStartModule={assessmentStartModule}
              assessmentDone={assessmentDone}
              moduleProgress={moduleProgress}
              cursor={screen === 'novo-paciente' ? registrationCursor : assessmentCursor}
              onCursorChange={screen === 'novo-paciente' ? setRegistrationCursor : updateAssessmentCursor}
              drawings={drawings}
              onDrawingChange={updateDrawing}
              inProgress={inProgress}
              progressInfo={progressInfo}
              onResumeAssessment={resumeAssessment}
              onResumeFromPicker={resumeFromPicker}
              onOpenModulePicker={() => setScreen('escolher-modulo')}
              onBack={() => setScreen(profileReturn)}
              onNewPatient={openNewPatient}
              onCancelRegistration={cancelRegistration}
              onFinishRegistration={finishRegistration}
              onChooseModule={chooseModule}
              onAssessmentComplete={assessmentComplete}
              onFinishAssessment={finishAssessment}
              onRestartAssessment={restartAssessment} />
          </Animated.View>
        </ScrollView>
        {!wide && <View style={styles.bottomNav} accessibilityLabel="Navegação principal">
          {demoNavigation.map(item => <DemoNavItemButton key={item.id} item={item} compact={compact}
            selected={isNavSelected(selectedScreen, item.id)} onPress={setScreen} styles={styles} />)}
        </View>}
      </View>
    </View>
  </SafeAreaView>;
}

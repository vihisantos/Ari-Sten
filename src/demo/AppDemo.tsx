import React, { useMemo, useState } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { WelcomeHero } from '../components/WelcomeHero';
import { colors, getThemeColors, type ColorScheme } from '../theme/colors';
import { DemoAssessment } from './DemoAssessment';
import { demoHistory, demoNotice, demoPatients, type DemoAnswers } from './data';

type DemoScreen = 'inicio' | 'pacientes' | 'avaliacoes' | 'historico' | 'configuracoes';

const navigation: { id: DemoScreen; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'pacientes', label: 'Pacientes' },
  { id: 'avaliacoes', label: 'Avaliações' },
  { id: 'historico', label: 'Histórico' },
  { id: 'configuracoes', label: 'Configurações' },
];

// React Native loads bundled static image assets through require().
// eslint-disable-next-line @typescript-eslint/no-require-imports
const originalMark = require('../../assets/branding/ari-sten-mark-original.png');

function makeStyles(theme: ReturnType<typeof getThemeColors>, wide: boolean) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    shell: { flex: 1, flexDirection: wide ? 'row' : 'column' },
    sidebar: { width: 224, backgroundColor: colors.brand.deepTeal, paddingTop: 24, paddingHorizontal: 12 },
    sidebarBrand: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginBottom: 20 },
    brandLogo: { width: 48, height: 48 },
    brandName: { fontSize: 21, fontWeight: '800', color: colors.brand.white },
    brandCaption: { color: '#C6E4E6', fontSize: 10, letterSpacing: 1 },
    demoSidebarBadge: { marginHorizontal: 12, marginBottom: 26, backgroundColor: '#12596A', borderRadius: 9,
      paddingVertical: 9, paddingHorizontal: 12, alignItems: 'center' },
    demoSidebarBadgeText: { color: colors.brand.turquoise, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
    sidebarItem: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, minHeight: 48, justifyContent: 'center' },
    sidebarSelected: { backgroundColor: '#12596A' },
    sidebarLabel: { fontWeight: '600', color: colors.brand.white, fontSize: 16 },
    sidebarFooter: { color: '#B6DEE1', fontSize: 12, marginTop: 'auto', marginBottom: 22, paddingHorizontal: 12, lineHeight: 18 },
    topbar: { minHeight: 88, paddingHorizontal: 22, paddingVertical: 15, backgroundColor: colors.brand.deepTeal,
      flexDirection: 'row', alignItems: 'center', gap: 14 },
    topLogo: { width: 52, height: 52 },
    topName: { fontSize: 23, fontWeight: '800', color: colors.brand.white },
    topCaption: { fontSize: 11, letterSpacing: 1.2, color: '#D2ECED' },
    content: { flex: 1 },
    scroll: { padding: wide ? 32 : 20, paddingBottom: wide ? 40 : 118, gap: 18, maxWidth: 1040,
      width: '100%', alignSelf: 'center' },
    demoBanner: { backgroundColor: colors.brand.turquoise, borderRadius: 10, paddingVertical: 9,
      paddingHorizontal: 12, alignItems: 'center' },
    demoBannerText: { color: colors.brand.deepTeal, fontSize: 12, fontWeight: '800', letterSpacing: 1.1 },
    heading: { color: theme.text, fontSize: wide ? 33 : 30, fontWeight: '800' },
    description: { color: theme.textSecondary, fontSize: 16, lineHeight: 24 },
    card: { backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border,
      padding: wide ? 23 : 19, gap: 12 },
    title: { color: theme.text, fontSize: 22, fontWeight: '800' },
    paragraph: { color: theme.textSecondary, fontSize: 15, lineHeight: 23 },
    button: { backgroundColor: theme.primary, borderRadius: 12, minHeight: 52, justifyContent: 'center',
      alignItems: 'center', paddingHorizontal: 18, alignSelf: 'flex-start' },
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
    patientRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 13 },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.brand.darkTeal,
      alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: colors.brand.white, fontSize: 15, fontWeight: '800' },
    recordName: { color: theme.text, fontSize: 18, fontWeight: '700' },
    meta: { color: theme.textSecondary, fontSize: 13, lineHeight: 20 },
    bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.brand.deepTeal,
      flexDirection: 'row', minHeight: 76, justifyContent: 'space-around', paddingVertical: 9 },
    tab: { flex: 1, paddingVertical: 15, alignItems: 'center', justifyContent: 'center',
      borderTopWidth: 3, borderTopColor: 'transparent' },
    tabActive: { borderTopColor: colors.brand.turquoise },
    tabLabel: { color: colors.brand.white, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  });
}

type DemoStyles = ReturnType<typeof makeStyles>;

interface NavButtonProps {
  id: DemoScreen;
  label: string;
  compact?: boolean;
  selected: boolean;
  onPress: (id: DemoScreen) => void;
  styles: DemoStyles;
}

/** Module scope: navigation buttons never change component identity. */
function NavButton({ id, label, compact = false, selected, onPress, styles }: NavButtonProps) {
  return <TouchableOpacity
    accessibilityRole="button"
    accessibilityState={{ selected }}
    onPress={() => onPress(id)}
    style={compact ? [styles.tab, selected && styles.tabActive] : [styles.sidebarItem, selected && styles.sidebarSelected]}
  >
    <Text style={compact ? styles.tabLabel : styles.sidebarLabel}>{label}</Text>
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
}

/**
 * Stable element type across answer updates: typing in a TextInput only updates
 * props, so focus and the on-screen keyboard are preserved.
 */
function Content({ screen, scheme, styles, answers, setAnswers, setScreen, setOverride }: ContentProps) {
  if (screen === 'inicio') {
    return <>
      <Text style={styles.heading}>Início</Text>
      <Text style={styles.description}>Explore a interface completa com dados fictícios e sem registrar informações reais.</Text>
      <WelcomeHero scheme={scheme} demo onStart={() => setScreen('avaliacoes')} />
      <Text style={styles.kicker}>ACESSO RÁPIDO</Text>
      <View style={styles.quickLinks}>
        <QuickLink id="pacientes" title="Pacientes" caption="Ver lista fictícia →" onPress={setScreen} styles={styles} />
        <QuickLink id="avaliacoes" title="Avaliações" caption="Abrir os 12 módulos →" onPress={setScreen} styles={styles} />
        <QuickLink id="historico" title="Histórico" caption="Ver registros ilustrativos →" onPress={setScreen} styles={styles} />
      </View>
    </>;
  }
  if (screen === 'pacientes') {
    return <>
      <Text style={styles.heading}>Pacientes</Text>
      <Text style={styles.description}>Lista ilustrativa de pacientes fictícios, definida localmente para demonstração visual.</Text>
      <View style={styles.card}>
        <Text style={styles.stageChip}>SOMENTE DADOS FICTÍCIOS</Text>
        <Text style={styles.warning}>{demoNotice}</Text>
      </View>
      {demoPatients.map(patient => <View key={patient.id} style={styles.card}>
        <View style={styles.patientRow}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{patient.initials}</Text></View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.recordName}>{patient.name}</Text>
            <Text style={styles.meta}>{patient.situation} • {patient.module}</Text>
            <Text style={styles.meta}>{patient.note}</Text>
          </View>
        </View>
      </View>)}
    </>;
  }
  if (screen === 'avaliacoes') {
    return <>
      <Text style={styles.stageChip}>12 MÓDULOS • FORMULÁRIOS INTERATIVOS • SOMENTE DADOS FICTÍCIOS</Text>
      <DemoAssessment scheme={scheme} answers={answers} onAnswersChange={setAnswers} />
    </>;
  }
  if (screen === 'historico') {
    return <>
      <Text style={styles.heading}>Histórico</Text>
      <Text style={styles.description}>Registros inventados para mostrar o layout do acompanhamento.</Text>
      {demoHistory.map(entry => <View key={entry.id} style={styles.card}>
        <Text style={styles.recordName}>{entry.module}</Text>
        <Text style={styles.meta}>{entry.patient} • {entry.when}</Text>
        <Text style={styles.stageChip}>{entry.state}</Text>
      </View>)}
      <View style={styles.card}>
        <Text style={styles.warning}>Nenhum escore clínico é calculado nesta demonstração. Os registros acima não representam atendimentos reais.</Text>
      </View>
    </>;
  }
  return <>
    <Text style={styles.heading}>Configurações</Text>
    <Text style={styles.description}>Preferências de visualização da demonstração.</Text>
    <View style={styles.card}>
      <Text style={styles.title}>Aparência</Text>
      <Text style={styles.paragraph}>Tema atual: {scheme === 'dark' ? 'escuro' : 'claro'}.</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.button}
        onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}>
        <Text style={styles.buttonText}>Alternar para tema {scheme === 'dark' ? 'claro' : 'escuro'}</Text>
      </TouchableOpacity>
    </View>
    <View style={styles.card}>
      <Text style={styles.title}>Modo demonstração</Text>
      <Text style={styles.paragraph}>Esta experiência usa apenas dados locais fictícios. Não há banco clínico, SQLCipher, serviços externos nem armazenamento de registros reais.</Text>
      <Text style={styles.warning}>{demoNotice}</Text>
    </View>
    <View style={styles.card}>
      <Text style={styles.title}>Backup e restauração</Text>
      <Text style={styles.paragraph}>Indisponíveis na demonstração, assim como na versão atual do aplicativo.</Text>
      <View style={styles.quickLinks}>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
          style={[styles.secondaryButton, { opacity: 0.5 }]}>
          <Text style={styles.secondaryTitle}>Exportar backup (indisponível)</Text>
          <Text style={styles.secondaryText}>Nenhum dado é gravado pela demo</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
          style={[styles.secondaryButton, { opacity: 0.5 }]}>
          <Text style={styles.secondaryTitle}>Restaurar backup (indisponível)</Text>
          <Text style={styles.secondaryText}>Somente após validação clínica</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.note}>Não registre dados reais de pacientes nesta demonstração.</Text>
    </View>
  </>;
}

/**
 * Expo Go-only visual demo. Reuses the clinical shell language and shared
 * preview components, but mounts no clinical repository, database or native
 * plugin. Every record shown here comes from ./data.ts.
 */
export function AppDemo() {
  const systemScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const [screen, setScreen] = useState<DemoScreen>('inicio');
  const [answers, setAnswers] = useState<DemoAnswers>({});
  const scheme = override ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = useMemo(() => getThemeColors(scheme), [scheme]);
  const wide = width >= 800;
  const styles = useMemo(() => makeStyles(theme, wide), [theme, wide]);

  return <SafeAreaView style={styles.root}>
    <StatusBar barStyle="light-content" />
    <View style={styles.shell}>
      {wide ? <View style={styles.sidebar}>
        <View style={styles.sidebarBrand}>
          <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.brandLogo} />
          <View><Text style={styles.brandName}>Ari Sten</Text><Text style={styles.brandCaption}>AVALIAÇÃO CLÍNICA</Text></View>
        </View>
        <View style={styles.demoSidebarBadge} accessibilityRole="text">
          <Text style={styles.demoSidebarBadgeText}>MODO DEMONSTRAÇÃO</Text>
        </View>
        {navigation.map(item => <NavButton key={item.id} {...item}
          selected={screen === item.id} onPress={setScreen} styles={styles} />)}
        <Text style={styles.sidebarFooter}>OFFLINE • DADOS FICTÍCIOS{'\n'}Nenhum registro clínico real</Text>
      </View> : null}
      <View style={styles.content}>
        {!wide && <View style={styles.topbar}>
          <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.topLogo} />
          <View><Text style={styles.topName}>Ari Sten</Text><Text style={styles.topCaption}>AVALIAÇÃO CLÍNICA</Text></View>
        </View>}
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.demoBanner} accessibilityRole="text">
            <Text style={styles.demoBannerText}>MODO DEMONSTRAÇÃO • DADOS FICTÍCIOS</Text>
          </View>
          <Content screen={screen} scheme={scheme} styles={styles} answers={answers}
            setAnswers={setAnswers} setScreen={setScreen} setOverride={setOverride} />
        </ScrollView>
        {!wide && <View style={styles.bottomNav}>
          {navigation.map(item => <NavButton key={item.id} {...item} compact
            selected={screen === item.id} onPress={setScreen} styles={styles} />)}
        </View>}
      </View>
    </View>
  </SafeAreaView>;
}

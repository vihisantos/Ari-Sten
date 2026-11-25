import React, { useState } from 'react';
import {
  Alert,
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
import { colors, getThemeColors } from './src/theme/colors';
import { isAssessmentNavigationBlocked } from './src/assessment/autosave-queue';
import { PatientsScreen } from './src/components/PatientsScreen';
import { AssessmentPreview } from './src/components/AssessmentPreview';
import { ProfessorProfileScreen } from './src/components/ProfessorProfileScreen';
import { WelcomeHero } from './src/components/WelcomeHero';
import { LocalAccessGate } from './src/components/LocalAccessGate';

type Screen = 'inicio' | 'pacientes' | 'avaliacoes' | 'historico' | 'configuracoes';

const navigation: { id: Screen; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'pacientes', label: 'Pacientes' },
  { id: 'avaliacoes', label: 'Avaliações' },
  { id: 'historico', label: 'Histórico' },
  { id: 'configuracoes', label: 'Configurações' },
];

// React Native loads bundled static image assets through require().
// eslint-disable-next-line @typescript-eslint/no-require-imports
const originalMark = require('./assets/branding/ari-sten-mark-original.png');

function AriStenHome() {
  const systemScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const [screen, setScreenState] = useState<Screen>('inicio');
  function setScreen(target: Screen) {
    if (target === screen) return;
    if (isAssessmentNavigationBlocked()) {
      Alert.alert('Salvamento em andamento', 'Aguarde o salvamento ou resolva a falha antes de trocar de tela.');
      return;
    }
    setScreenState(target);
  }
  const scheme = override ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = getThemeColors(scheme);
  const wide = width >= 800;
  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    shell: { flex: 1, flexDirection: wide ? 'row' : 'column' },
    sidebar: { width: 224, backgroundColor: colors.brand.deepTeal, paddingTop: 24, paddingHorizontal: 12 },
    sidebarBrand: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, marginBottom: 38 },
    brandLogo: { width: 48, height: 48 },
    brandName: { fontSize: 21, fontWeight: '800', color: colors.brand.white },
    brandCaption: { color: '#C6E4E6', fontSize: 10, letterSpacing: 1 },
    sidebarItem: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, minHeight: 48, justifyContent: 'center' },
    sidebarSelected: { backgroundColor: '#12596A' },
    sidebarLabel: { fontWeight: '600', color: colors.brand.white, fontSize: 16 },
    sidebarFooter: { color: '#B6DEE1', fontSize: 12, marginTop: 'auto', marginBottom: 22, paddingHorizontal: 12 },
    topbar: { minHeight: 88, paddingHorizontal: 24, paddingVertical: 15, backgroundColor: colors.brand.deepTeal, flexDirection: 'row', alignItems: 'center', gap: 14 },
    topLogo: { width: 54, height: 54 },
    topName: { fontSize: 24, fontWeight: '800', color: colors.brand.white },
    topCaption: { fontSize: 11, letterSpacing: 1.2, color: '#D2ECED' },
    content: { flex: 1 },
    scroll: { padding: wide ? 32 : 22, paddingBottom: wide ? 40 : 118, gap: 18, maxWidth: 1040, width: '100%', alignSelf: 'center' },
    heading: { color: theme.text, fontSize: wide ? 33 : 30, fontWeight: '800' },
    description: { color: theme.textSecondary, fontSize: 16, lineHeight: 24 },
    card: { backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border, padding: 23, gap: 12 },
    title: { color: theme.text, fontSize: 22, fontWeight: '800' },
    paragraph: { color: theme.textSecondary, fontSize: 15, lineHeight: 23 },
    button: { backgroundColor: theme.primary, borderRadius: 12, minHeight: 52, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, alignSelf: 'flex-start' },
    buttonText: { color: theme.primaryText, fontSize: 15, fontWeight: '700' },
    secondaryButton: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 12, padding: 17, flex: 1, minHeight: 80 },
    secondaryTitle: { color: theme.text, fontSize: 18, fontWeight: '700' },
    secondaryText: { color: theme.textSecondary, marginTop: 5 },
    quickLinks: { flexDirection: wide ? 'row' : 'column', gap: 12 },
    kicker: { color: theme.textSecondary, fontSize: 13, fontWeight: '700', letterSpacing: 1.2 },
    note: { color: theme.textSecondary, fontSize: 13, marginTop: 6, lineHeight: 20 },
    bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: colors.brand.deepTeal, flexDirection: 'row', minHeight: 76, justifyContent: 'space-around', paddingVertical: 9 },
    tab: { flex: 1, paddingVertical: 15, alignItems: 'center', justifyContent: 'center', borderTopWidth: 3, borderTopColor: 'transparent' },
    tabActive: { borderTopColor: colors.brand.turquoise },
    tabLabel: { color: colors.brand.white, fontSize: 12, fontWeight: '600' },
  });

  function NavButton({ id, label, compact = false }: { id: Screen; label: string; compact?: boolean }) {
    return <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: screen === id }}
      onPress={() => setScreen(id)}
      style={compact ? [styles.tab, screen === id && styles.tabActive] : [styles.sidebarItem, screen === id && styles.sidebarSelected]}
    >
      <Text style={compact ? styles.tabLabel : styles.sidebarLabel}>{label}</Text>
    </TouchableOpacity>;
  }

  function QuickLink({ id, title, caption }: { id: Screen; title: string; caption: string }) {
    return <TouchableOpacity accessibilityRole="button" onPress={() => setScreen(id)} style={styles.secondaryButton}>
      <Text style={styles.secondaryTitle}>{title}</Text>
      <Text style={styles.secondaryText}>{caption}</Text>
    </TouchableOpacity>;
  }

  function Content() {
    if (screen === 'inicio') {
      return <>
        <Text style={styles.heading}>Início</Text>
        <Text style={styles.description}>Organize seus atendimentos sem depender da internet.</Text>
        <WelcomeHero scheme={scheme} onStart={() => setScreen('avaliacoes')} />
        <Text style={styles.kicker}>ACESSO RÁPIDO</Text>
        <View style={styles.quickLinks}>
          <QuickLink id="pacientes" title="Pacientes" caption="Consultar e cadastrar →" />
          <QuickLink id="avaliacoes" title="Avaliações" caption="Iniciar ou retomar →" />
        </View>
      </>;
    }
    if (screen === 'pacientes') return <PatientsScreen scheme={scheme} />;
    if (screen === 'avaliacoes') return <AssessmentPreview scheme={scheme} />;
    if (screen === 'historico') {
      return <>
        <Text style={styles.heading}>Histórico</Text>
        <Text style={styles.description}>Acompanhamento de avaliações concluídas.</Text>
        <View style={styles.card}>
          <Text style={styles.title}>Seu histórico aparecerá aqui</Text>
          <Text style={styles.paragraph}>Não há dados de demonstração fingindo ser registros reais.</Text>
        </View>
      </>;
    }
    return <>
      <Text style={styles.heading}>Configurações</Text>
      <Text style={styles.description}>Personalize a visualização do aplicativo.</Text>
      <View style={styles.card}>
        <Text style={styles.title}>Aparência</Text>
        <Text style={styles.paragraph}>Tema atual: {scheme === 'dark' ? 'escuro' : 'claro'}.</Text>
        <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}>
          <Text style={styles.buttonText}>Alternar para tema {scheme === 'dark' ? 'claro' : 'escuro'}</Text>
        </TouchableOpacity>
      </View>
      <ProfessorProfileScreen scheme={scheme} />
      <View style={styles.card}>
        <Text style={styles.title}>Backup e restauração</Text>
        <Text style={styles.paragraph}>O backup completo vai incluir pacientes, avaliações, respostas, perfil e futuros anexos em um arquivo protegido. A exportação e a restauração ainda não estão disponíveis.</Text>
        <View style={styles.quickLinks}>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
            style={[styles.secondaryButton, { opacity: 0.5 }]}>
            <Text style={styles.secondaryTitle}>Exportar backup (em preparação)</Text>
            <Text style={styles.secondaryText}>Arquivo criptografado com CSV interno</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
            style={[styles.secondaryButton, { opacity: 0.5 }]}>
            <Text style={styles.secondaryTitle}>Restaurar backup (em preparação)</Text>
            <Text style={styles.secondaryText}>Restauração completa somente após validação</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.note}>Não há backup restaurável nesta versão. Não registre dados reais de pacientes antes da proteção de acesso, criptografia e restauração testada.</Text>
      </View>
    </>;
  }

  return <SafeAreaView style={styles.root}>
    <StatusBar barStyle="light-content" />
    <View style={styles.shell}>
      {wide ? <View style={styles.sidebar}>
        <View style={styles.sidebarBrand}>
          <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.brandLogo} />
          <View><Text style={styles.brandName}>Ari Sten</Text><Text style={styles.brandCaption}>AVALIAÇÃO CLÍNICA</Text></View>
        </View>
        {navigation.map(item => <NavButton key={item.id} {...item} />)}
        <Text style={styles.sidebarFooter}>OFFLINE • Dados locais em desenvolvimento</Text>
      </View> : null}
      <View style={styles.content}>
        {!wide && <View style={styles.topbar}>
          <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.topLogo} />
          <View><Text style={styles.topName}>Ari Sten</Text><Text style={styles.topCaption}>AVALIAÇÃO CLÍNICA</Text></View>
        </View>}
        <ScrollView contentContainerStyle={styles.scroll}><Content /></ScrollView>
        {!wide && <View style={styles.bottomNav}>
          {navigation.filter(item => item.id !== 'configuracoes').map(item => <NavButton key={item.id} {...item} compact />)}
          <NavButton id="configuracoes" label="Ajustes" compact />
        </View>}
      </View>
    </View>
  </SafeAreaView>;
}

export default function App() {
  // Explicit Expo Go demo only. The normal APK always starts locked.
  if (process.env.EXPO_PUBLIC_ARI_DEMO === '1') return <AriStenHome />;
  return <LocalAccessGate><AriStenHome /></LocalAccessGate>;
}

import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { AssessmentPreview } from './src/components/AssessmentPreview';
import { WelcomeHero } from './src/components/WelcomeHero';
import { getThemeColors } from './src/theme/colors';

/** Expo Go-only preview. Never mount patient screens or clinical repositories here. */
export default function AppExpoGo() {
  const system = useColorScheme();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const [showAssessments, setShowAssessments] = useState(false);
  const scheme = override ?? (system === 'dark' ? 'dark' : 'light');
  const theme = getThemeColors(scheme);
  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    scroll: { padding: 20, paddingBottom: 60, gap: 18 },
    header: { backgroundColor: '#003A4A', borderRadius: 20, padding: 24, gap: 8 },
    name: { fontSize: 30, color: '#FFFFFF', fontWeight: '800' },
    subtitle: { fontSize: 15, color: '#D2ECED', lineHeight: 23 },
    card: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 18, padding: 20, gap: 14 },
    title: { fontSize: 21, color: theme.text, fontWeight: '800' },
    body: { fontSize: 15, color: theme.textSecondary, lineHeight: 23 },
    button: { backgroundColor: theme.primary, borderRadius: 12, minHeight: 54, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
    buttonText: { color: theme.primaryText, fontWeight: '800', fontSize: 16 },
    secondary: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
    secondaryText: { color: theme.text, fontWeight: '700' },
    warning: { color: theme.error, fontSize: 14, lineHeight: 21 },
  });
  return <SafeAreaView style={styles.root}>
    <ScrollView contentContainerStyle={styles.scroll}>
      {showAssessments ? <>
        <TouchableOpacity accessibilityRole="button" onPress={() => setShowAssessments(false)}
          style={[styles.button, styles.secondary]}>
          <Text style={styles.secondaryText}>Voltar para início</Text>
        </TouchableOpacity>
        <AssessmentPreview scheme={scheme} />
      </> : <>
        <WelcomeHero scheme={scheme} demo onStart={() => setShowAssessments(true)} />
        <View style={styles.card}>
          <Text style={styles.title}>Demonstração segura</Text>
          <Text style={styles.body}>Formulário e silhuetas para explorar com dados fictícios.</Text>
          <Text style={styles.warning}>Não use dados reais de pacientes. Sem cadastro clínico, dados pessoais, escores ou backup clínico.</Text>
        </View>
      </>}
      <TouchableOpacity accessibilityRole="button"
        onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}
        style={[styles.button, styles.secondary]}>
        <Text style={styles.secondaryText}>Alternar tema claro/escuro</Text>
      </TouchableOpacity>
    </ScrollView>
  </SafeAreaView>;
}

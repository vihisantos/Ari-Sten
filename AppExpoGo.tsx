import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { AssessmentPreview } from './src/components/AssessmentPreview';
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
      <View style={styles.header}>
        <Text style={styles.name}>Ari Sten</Text>
        <Text style={styles.subtitle}>Prévia interativa para iPhone • Expo Go</Text>
        <Text style={styles.subtitle}>Apenas demonstração. Não use dados reais de pacientes.</Text>
      </View>
      {showAssessments ? <>
        <TouchableOpacity accessibilityRole="button" onPress={() => setShowAssessments(false)}
          style={[styles.button, styles.secondary]}>
          <Text style={styles.secondaryText}>Voltar para início</Text>
        </TouchableOpacity>
        <AssessmentPreview scheme={scheme} />
      </> : <View style={styles.card}>
        <Text style={styles.title}>Experimente as avaliações</Text>
        <Text style={styles.body}>Explore o formulário sociodemográfico e a escala original de nove silhuetas. Escolhas fictícias são armazenadas apenas localmente.</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => setShowAssessments(true)} style={styles.button}>
          <Text style={styles.buttonText}>Abrir demonstração</Text>
        </TouchableOpacity>
        <Text style={styles.warning}>Sem cadastro clínico, sem dados pessoais, sem escores e sem backup clínico.</Text>
      </View>}
      <TouchableOpacity accessibilityRole="button"
        onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}
        style={[styles.button, styles.secondary]}>
        <Text style={styles.secondaryText}>Alternar tema claro/escuro</Text>
      </TouchableOpacity>
    </ScrollView>
  </SafeAreaView>;
}

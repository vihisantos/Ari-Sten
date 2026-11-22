import React, { useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { colors, getThemeColors } from './src/theme/colors';

export default function App() {
  const systemScheme = useColorScheme();
  const [override, setOverride] = useState<'light' | 'dark' | null>(null);
  const scheme = override ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const theme = getThemeColors(scheme);
  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.background },
    content: { flex: 1, justifyContent: 'center', padding: 28, gap: 16 },
    mark: { color: colors.brand.turquoise, fontSize: 62, textAlign: 'center' },
    heading: { color: theme.text, fontSize: 30, fontWeight: '700', textAlign: 'center' },
    description: { color: theme.textSecondary, fontSize: 17, lineHeight: 26, textAlign: 'center' },
    button: { backgroundColor: theme.primary, borderRadius: 14, padding: 16, alignItems: 'center', minHeight: 52 },
    buttonText: { color: theme.primaryText, fontSize: 16, fontWeight: '700' },
    label: { color: theme.textSecondary, textAlign: 'center' },
  });
  return <SafeAreaView style={styles.root}>
    <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
    <View style={styles.content}>
      <Text style={styles.mark} accessibilityLabel="Estrela Ari Sten">★</Text>
      <Text style={styles.heading}>Ari Sten</Text>
      <Text style={styles.description}>Avaliação fisioterapêutica offline. Interface inicial em desenvolvimento — ainda não registre pacientes.</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => setOverride(scheme === 'dark' ? 'light' : 'dark')}>
        <Text style={styles.buttonText}>Alternar para tema {scheme === 'dark' ? 'claro' : 'escuro'}</Text>
      </TouchableOpacity>
      <Text style={styles.label}>Tema atual: {scheme === 'dark' ? 'escuro' : 'claro'}</Text>
    </View>
  </SafeAreaView>;
}

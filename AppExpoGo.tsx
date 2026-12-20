import React, { useState } from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AppDemo } from './src/demo/AppDemo';

// React Native resolves this to the exact approved Ari Sten brand asset.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const originalMark = require('./assets/branding/ari-sten-mark-original.png');

/**
 * QA/demo entrypoint. The access button opens the complete in-memory demo UI;
 * it does not authenticate a real account or mount the clinical database.
 */
export default function AppExpoGo() {
  const [entered, setEntered] = useState(false);
  if (entered) return <AppDemo />;

  return <SafeAreaView style={styles.root}>
    <View style={styles.panel}>
      <Image source={originalMark} accessibilityLabel="Logo oficial Ari Sten" resizeMode="contain" style={styles.logo} />
      <Text style={styles.kicker}>AMBIENTE DE HOMOLOGAÇÃO</Text>
      <Text style={styles.title}>Ari Sten</Text>
      <Text style={styles.subtitle}>Entre no sistema para explorar a experiência completa.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Modo de demonstração</Text>
        <Text style={styles.noticeBody}>Este ambiente usa somente dados fictícios em memória. Não use dados reais de pacientes. Não há login real, banco clínico, sincronização ou envio de informações.</Text>
      </View>
      <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => setEntered(true)}>
        <Text style={styles.buttonText}>Entrar no sistema</Text>
      </TouchableOpacity>
      <Text style={styles.footer}>Acesso livre para testes • Nenhum dado real</Text>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', backgroundColor: '#F6F2EA', padding: 22 },
  panel: { width: '100%', maxWidth: 470, alignSelf: 'center', alignItems: 'center', padding: 30, gap: 15, borderRadius: 24, backgroundColor: '#FFFEFC', borderWidth: 1, borderColor: '#E8E1D7' },
  logo: { width: 104, height: 104, marginBottom: 4 },
  kicker: { color: '#718078', fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: '#19343A', fontSize: 34, fontWeight: '800', letterSpacing: -1.2 },
  subtitle: { color: '#66736E', fontSize: 15, lineHeight: 23, textAlign: 'center' },
  notice: { width: '100%', marginTop: 8, padding: 15, borderRadius: 14, backgroundColor: '#F5F1E8', gap: 6 },
  noticeTitle: { color: '#344B43', fontSize: 13, fontWeight: '800' },
  noticeBody: { color: '#66736E', fontSize: 12, lineHeight: 19 },
  button: { width: '100%', minHeight: 54, justifyContent: 'center', alignItems: 'center', marginTop: 5, borderRadius: 13, backgroundColor: '#075A63' },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  footer: { color: '#89938B', fontSize: 11, textAlign: 'center' },
});

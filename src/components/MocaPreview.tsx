import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { mocaSections, mocaSource } from '../assessment/moca';
import { mocaVisualImageUri } from '../assessment/moca-original-figure';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/** Read-only source reference. Never offer patient entry or clinical score here. */
export function MocaPreview({ scheme, sectionId }: { scheme: ColorScheme; sectionId: string }) {
  const theme = getThemeColors(scheme);
  const section = mocaSections.find(item => item.id === sectionId);
  if (!section) return null;
  const index = mocaSections.findIndex(item => item.id === sectionId);
  const styles = StyleSheet.create({
    eyebrow: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: theme.primary },
    heading: { fontSize: 22, fontWeight: '800', color: theme.text, lineHeight: 29 },
    text: { fontSize: 16, lineHeight: 25, color: theme.text },
    secondary: { fontSize: 14, lineHeight: 21, color: theme.textSecondary },
    line: { backgroundColor: theme.background, borderRadius: 12, padding: 15, borderWidth: 1, borderColor: theme.border },
    warning: { fontSize: 14, color: theme.error, lineHeight: 21 },
    imagePanel: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 14, minWidth: 620 },
  });

  return <View style={{ gap: 14 }}>
    <Text style={styles.eyebrow}>MoCA • SEÇÃO {index + 1} DE {mocaSections.length}</Text>
    <Text style={styles.heading}>{section.title}</Text>
    <Text style={styles.secondary}>Página impressa {section.printedPage} • {mocaSource.title}</Text>
    {section.originalFigure && <>
      <Text style={styles.secondary}>Figura original do instrumento. Deslize horizontalmente para visualizar a imagem completa.</Text>
      <ScrollView horizontal accessibilityLabel="Figura original do MoCA, página 45">
        <View style={styles.imagePanel}>
          <Image source={{ uri: mocaVisualImageUri }} resizeMode="contain"
            accessibilityLabel="Figura original do MoCA: traçado visuoespacial, cubo, relógio e figuras de nomeação"
            style={{ width: 620, height: 380 }} />
        </View>
      </ScrollView>
    </>}
    {section.lines.map((line, i) =>
      <View key={i} style={styles.line}>
        <Text style={styles.text}>{line}</Text>
      </View>,
    )}
    <Text style={styles.warning}>Prévia documental: sem resposta, pontuação, diagnóstico ou gravação de dados reais. Texto provisório pendente de revisão visual e autorização de uso clínico.</Text>
  </View>;
}

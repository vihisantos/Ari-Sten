import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { mnaItems, mnaInterpretation, mnaSource } from '../assessment/mna';
import { mnaOriginalPageUri } from '../assessment/mna-original-page';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/** Source-faithful, read-only preview: no answers, scores, diagnosis, or patient data. */
export function MnaPreview({ scheme, itemId }: { scheme: ColorScheme; itemId: string }) {
  const theme = getThemeColors(scheme);
  const item = mnaItems.find(entry => entry.id === itemId);
  const interpretation = itemId === mnaInterpretation.id;
  if (!item && !interpretation) return null;

  const styles = StyleSheet.create({
    eyebrow: { color: theme.primary, fontSize: 13, fontWeight: '800', letterSpacing: 0.7 },
    heading: { color: theme.text, fontSize: 22, fontWeight: '800', lineHeight: 30 },
    body: { color: theme.text, fontSize: 16, lineHeight: 24, flexShrink: 1 },
    caption: { color: theme.textSecondary, fontSize: 14, lineHeight: 22 },
    line: { backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1,
      borderRadius: 12, padding: 15, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    score: { color: theme.primary, fontSize: 16, fontWeight: '800', minWidth: 34 },
    warning: { color: theme.error, fontSize: 14, lineHeight: 22 },
    section: { color: theme.text, fontSize: 18, fontWeight: '800' },
    page: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 8 },
  });
  return <View style={{ gap: 14 }}>
    <Text style={styles.eyebrow}>MNA® • PÁGINA IMPRESSA {mnaSource.printedPage} • DEMONSTRAÇÃO</Text>
    {item ? <>
      <Text style={styles.caption}>{item.section}</Text>
      <Text style={styles.heading}>{item.prompt}</Text>
      {(item.id === 'mna-f' ? [] : (item.options ?? [])).map((option, index) => <View key={index} style={styles.line}>
        <Text style={styles.score}>{option.score}</Text>
        <Text style={styles.body}>{option.text}</Text>
      </View>)}
      {item.id === 'mna-f' ? <Text style={styles.caption}>Pontuação calculada automaticamente com o peso e a altura cadastrados.</Text> : null}\n      {(item.notes ?? []).map((note, index) => <View key={index} style={styles.line}>
        <Text style={styles.body}>{note}</Text>
      </View>)}
    </> : <>
      <Text style={styles.heading}>{mnaInterpretation.title}</Text>
      <Text style={styles.caption}>Imagem original para conferência. Deslize horizontalmente para visualizar a página completa.</Text>
      <ScrollView horizontal accessibilityLabel="Página 48 original do MNA para auditoria documental">
        <View style={styles.page}>
          <Image source={{ uri: mnaOriginalPageUri }} resizeMode="contain"
            accessibilityLabel="Página 48 do formulário original do Mini Nutritional Assessment"
            style={{ width: 520, height: 740 }} />
        </View>
      </ScrollView>
      <Text style={styles.caption}>Instruções, subtotais e classificações como impressos no documento original; nenhum cálculo é realizado.</Text>
      {mnaInterpretation.sourceInstructions.map((line, index) =>
        <Text key={index} style={styles.caption}>{line}</Text>)}
      <Text style={styles.section}>Triagem</Text>
      {mnaInterpretation.screening.map(row => <View key={row.range} style={styles.line}>
        <Text style={styles.score}>{row.range}</Text><Text style={styles.body}>{row.meaning}</Text>
      </View>)}
      <Text style={styles.section}>Avaliação do Estado Nutricional</Text>
      {mnaInterpretation.global.map(row => <View key={row.range} style={styles.line}>
        <Text style={styles.score}>{row.range}</Text><Text style={styles.body}>{row.meaning}</Text>
      </View>)}
    </>}
    <Text style={styles.warning}>Prévia documental offline: não selecione respostas nem utilize para avaliar pacientes reais. Não há cálculo de IMC, escore ou diagnóstico. Texto pendente de conferência com a imagem original e validação de uso clínico.</Text>
  </View>;
}

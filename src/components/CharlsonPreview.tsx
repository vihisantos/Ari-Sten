import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { charlsonAgeGroups, charlsonConditions, charlsonSections, charlsonSource } from '../assessment/charlson';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/** Read-only source reference — no age selection, clinical scores or patient data. */
export function CharlsonPreview({ scheme, sectionId }: { scheme: ColorScheme; sectionId: string }) {
  const theme = getThemeColors(scheme);
  const section = charlsonSections.find(item => item.id === sectionId);
  if (!section) return null;
  const ageMode = sectionId === 'charlson-idade';
  const styles = StyleSheet.create({
    heading: { color: theme.text, fontSize: 23, fontWeight: '800' },
    caption: { color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    row: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border,
      borderRadius: 12, padding: 14, flexDirection: 'row', justifyContent: 'space-between', gap: 10, alignItems: 'center' },
    label: { color: theme.text, fontSize: 15, lineHeight: 22, flex: 1 },
    weight: { color: theme.primary, fontSize: 17, fontWeight: '800' },
    alert: { color: theme.error, fontSize: 14, lineHeight: 22 },
  });
  return <View style={{ gap: 13 }}>
    <Text style={styles.heading}>{section.title}</Text>
    <Text style={styles.caption}>Fonte: {charlsonSource.title} • página impressa {charlsonSource.printedPage} • referência documental.</Text>
    {ageMode
      ? charlsonAgeGroups.map(group => <View key={group.label} style={{ gap: 4 }}>
        <View style={styles.row}>
          <Text style={styles.label}>{group.label}</Text>
          <Text style={styles.weight}>{group.points} {group.points === 1 ? 'ponto' : 'pontos'}</Text>
        </View>
        {'sourceInconsistent' in group && group.sourceInconsistent &&
          <Text style={styles.alert}>Intervalo inconsistente no original (“90 – 89 anos”); não foi corrigido por suposição.</Text>}
      </View>)
      : charlsonConditions.map(item => <View key={item.label} style={styles.row}>
        <Text style={styles.label}>{item.label}</Text>
        <Text style={styles.weight}>{item.weight} {item.weight === 1 ? 'ponto' : 'pontos'}</Text>
      </View>)}
    <Text style={styles.alert}>Prévia sem seleção de doenças, cálculo de escore ou registro de pacientes. Exige conferência com a imagem original antes de uso clínico.</Text>
  </View>;
}

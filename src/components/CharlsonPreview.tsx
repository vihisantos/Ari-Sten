import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { charlsonAgeGroupFor, charlsonConditionsByWeight, charlsonSource } from '../assessment/charlson';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/** Read-only Charlson reference. Age is derived from the patient's birth date. */
export function CharlsonPreview({ scheme, age }: { scheme: ColorScheme; age?: string }) {
  const theme = getThemeColors(scheme);
  const ageGroup = charlsonAgeGroupFor(age);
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
    <Text style={styles.heading}>{charlsonSource.title}</Text>
    <Text style={styles.caption}>Fonte: página impressa {charlsonSource.printedPage}. A faixa etária é identificada automaticamente pela data de nascimento.</Text>
    <View style={styles.row}>
      <Text style={styles.label}>{ageGroup ? `Idade: ${age} anos • ${ageGroup.label}` : 'Faixa etária indisponível. Confira a data de nascimento no cadastro.'}</Text>
      {ageGroup ? <Text style={styles.weight}>{ageGroup.points} {ageGroup.points === 1 ? 'ponto' : 'pontos'}</Text> : null}
    </View>
    <Text style={styles.caption}>Condições organizadas por peso no instrumento. São referências da tabela, não doenças atribuídas ao paciente nem opções para marcar.</Text>
    {charlsonConditionsByWeight.map(group => <View key={group.weight} style={{ gap: 7 }}>
      <Text style={styles.weight}>Peso {group.weight}</Text>
      {group.conditions.map(item => <View key={item.label} style={styles.row}>
        <Text style={styles.label}>{item.label}</Text>
        <Text style={styles.weight}>{item.weight} {item.weight === 1 ? 'ponto' : 'pontos'}</Text>
      </View>)}
    </View>)}
    <Text style={styles.alert}>A tabela não registra diagnósticos e não calcula pontuação clínica total. As perguntas sobre doenças nos demais módulos permanecem independentes.</Text>
  </View>;
}

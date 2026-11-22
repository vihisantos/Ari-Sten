import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { figmaColors } from './figma-colors';
import type { DemoAnswers } from './data';
import { patientInitialsFromName, patientSummaryFromAnswers } from './patient-flow';

interface PatientContextCardProps {
  name: string;
  answers: DemoAnswers;
  phase: 'cadastro' | 'avaliacao';
}

/**
 * Ficha viva do paciente: aparece no lugar de "Paciente de demonstração" dos
 * SVGs e ganha dados automaticamente conforme as respostas são preenchidas.
 * Tudo vem das respostas atuais, em memória; nada é gravado fora do app.
 */
export function PatientContextCard({ name, answers, phase }: PatientContextCardProps) {
  const [expanded, setExpanded] = useState(false);
  const items = useMemo(() => patientSummaryFromAnswers(answers), [answers]);
  const visible = expanded ? items : items.slice(0, 4);
  const displayName = name || 'Paciente de demonstração';

  return <View style={styles.card} accessibilityLabel="Ficha do paciente nesta sessão">
    <View style={styles.identity}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{name ? patientInitialsFromName(name) : 'AS'}</Text>
      </View>
      <View style={styles.identityText}>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.subtitle}>Avaliação fisioterapêutica</Text>
      </View>
    </View>
    <View style={styles.chipRow}>
      <View style={styles.chipActive}>
        <Text style={styles.chipActiveText}>EM ANDAMENTO</Text>
      </View>
      <View style={styles.chip}>
        <Text style={styles.chipText}>Rascunho local</Text>
      </View>
      <View style={styles.chip}>
        <Text style={styles.chipText}>{phase === 'cadastro' ? 'Cadastro em edição' : 'Dados desta sessão'}</Text>
      </View>
    </View>
    {items.length === 0 ? (
      <Text style={styles.empty}>O nome e os dados do paciente aparecem aqui assim que forem preenchidos.</Text>
    ) : (
      <View style={styles.summary}>
        {visible.map(item => <View key={item.id} style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>{item.label}</Text>
          <Text style={styles.summaryValue} numberOfLines={2}>{item.value}</Text>
        </View>)}
        {items.length > 4 ? <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'Mostrar menos dados do paciente' : 'Ver todos os dados do paciente'}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(current => !current)}
          style={styles.moreButton}
        >
          <Text style={styles.moreText}>{expanded ? 'Mostrar menos' : `Ver todos os dados (${items.length})`}</Text>
        </TouchableOpacity> : null}
      </View>
    )}
    <Text style={styles.footnote}>Nenhum dado é enviado ou gravado em banco clínico.</Text>
  </View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: figmaColors.header,
    borderColor: figmaColors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: figmaColors.softPanel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: figmaColors.steel, fontSize: 15, fontWeight: '800' },
  identityText: { flex: 1, gap: 3 },
  name: { color: figmaColors.ink, fontSize: 17, fontWeight: '800' },
  subtitle: { color: figmaColors.muted, fontSize: 12, lineHeight: 17 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chipActive: { backgroundColor: figmaColors.tealBright, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  chipActiveText: { color: figmaColors.header, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  chip: { backgroundColor: figmaColors.header, borderColor: figmaColors.border, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  chipText: { color: figmaColors.muted, fontSize: 10, fontWeight: '700' },
  summary: { gap: 7, paddingTop: 2 },
  summaryRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  summaryLabel: { color: figmaColors.muted, fontSize: 12, fontWeight: '700', width: 118 },
  summaryValue: { color: figmaColors.ink, fontSize: 12, fontWeight: '600', flex: 1 },
  moreButton: { alignSelf: 'flex-start', paddingVertical: 4 },
  moreText: { color: figmaColors.teal, fontSize: 12, fontWeight: '800' },
  empty: { color: figmaColors.muted, fontSize: 12, lineHeight: 18 },
  footnote: { color: figmaColors.muted, fontSize: 11, lineHeight: 16 },
});

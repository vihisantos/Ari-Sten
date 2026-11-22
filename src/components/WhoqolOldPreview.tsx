import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { whoqolOldIntroductions, whoqolOldQuestions, whoqolOldSource } from '../assessment/whoqol-old';
import { whoqolOldPage49Uri } from '../assessment/whoqol-old-original-49';
import { whoqolOldPage50Uri } from '../assessment/whoqol-old-original-50';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/** Reference only. Display all five answer labels without collecting choices. */
export function WhoqolOldPreview({ scheme, itemId }: { scheme: ColorScheme; itemId: string }) {
  const theme = getThemeColors(scheme);
  const question = whoqolOldQuestions.find(item => item.id === itemId);
  if (!question) return null;
  const intro = whoqolOldIntroductions.filter(note => note.start === question.number);
  const showPageImage = question.number === 1 || question.number === 14;
  const styles = StyleSheet.create({
    eyebrow: { color: theme.primary, fontSize: 13, fontWeight: '800', letterSpacing: 0.7 },
    heading: { color: theme.text, fontSize: 22, fontWeight: '800', lineHeight: 30 },
    text: { color: theme.text, fontSize: 15, lineHeight: 23, flexShrink: 1 },
    caption: { color: theme.textSecondary, fontSize: 14, lineHeight: 22 },
    note: { padding: 14, borderWidth: 1, borderColor: theme.border,
      backgroundColor: theme.background, borderRadius: 12 },
    option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12,
      borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface },
    marker: { color: theme.primary, fontSize: 17, fontWeight: '800' },
    page: { backgroundColor: '#FFFFFF', padding: 9, borderRadius: 12 },
    warning: { color: theme.error, fontSize: 14, lineHeight: 22 },
  });
  return <View style={{ gap: 13 }}>
    <Text style={styles.eyebrow}>WHOQOL–OLD • QUESTÃO {question.number} DE {whoqolOldQuestions.length}</Text>
    <Text style={styles.caption}>Página impressa {question.page} • {whoqolOldSource.title}</Text>
    {intro.map(note => <View key={note.text} style={styles.note}><Text style={styles.text}>{note.text}</Text></View>)}
    <Text style={styles.heading}>Q.{question.number} {question.question}</Text>
    {question.options.map((option, index) => <View key={index} style={styles.option} accessibilityLabel={option}>
      <Text style={styles.marker}>○</Text><Text style={styles.text}>{option}</Text>
    </View>)}
    {showPageImage && <>
      <Text style={styles.caption}>Imagem original da página {question.page} para conferência. Deslize horizontalmente para visualizar.</Text>
      <ScrollView horizontal accessibilityLabel={`Imagem original da página ${question.page} do WHOQOL-OLD`}>
        <View style={styles.page}>
          <Image source={{ uri: question.page === 49 ? whoqolOldPage49Uri : whoqolOldPage50Uri }}
            resizeMode="contain" accessibilityLabel={`Formulário original da página ${question.page}`}
            style={{ width: 520, height: 740 }} />
        </View>
      </ScrollView>
    </>}
    <Text style={styles.warning}>Prévia documental offline, não interativa: sem coleta ou gravação de respostas, escores, diagnóstico ou pacientes reais. Conferir fac-símile e autorização do instrumento antes de uso clínico.</Text>
  </View>;
}

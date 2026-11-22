import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { sppbPages, sppbSource } from '../assessment/sppb';
import { sppbPage51Uri } from '../assessment/sppb-original-51';
import { sppbPage52Uri } from '../assessment/sppb-original-52';
import { sppbPage53Uri } from '../assessment/sppb-original-53';
import { sppbPage54Uri } from '../assessment/sppb-original-54';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/**
 * An offline, read-only reproduction of source SPPB pages.
 * Source Markdown is preserved without clinical corrections and rendered as text.
 * No timer, result input, threshold decision or patient writing is exposed.
 */
const originalPageImages = {
  51: sppbPage51Uri, 52: sppbPage52Uri, 53: sppbPage53Uri, 54: sppbPage54Uri,
} as const;

function visibleSourceLine(line: string): string {
  return line
    .replace(/^#{1,5}\s+/, '')
    .replace(/\*\*/g, '')
    .replace(/^\s*[-*]\s+/, '• ')
    .replace(/^\|/, '').replace(/\|$/, '').replace(/\s*\|\s*/g, '  ·  ')
    .replace(/^>\s*/, '');
}
function sourceLines(source: string): string[] {
  return source.split('\n').map(line => line.trim()).filter(line =>
    line !== '' &&
    !/^<\/?details|^<summary>|^<\/summary>|^!\[/.test(line) &&
    !/^\|[-\s|:]+\|?$/.test(line),
  ).map(visibleSourceLine);
}

export function SppbPreview({ scheme, itemId }: { scheme: ColorScheme; itemId: string }) {
  const theme = getThemeColors(scheme);
  const page = sppbPages.find(item => item.id === itemId);
  if (!page) return null;
  const ambiguousGait = page.printedPage === 52 || page.printedPage === 53;
  const contradictoryChair = page.printedPage === 53;
  const styles = StyleSheet.create({
    heading: { color: theme.text, fontSize: 23, fontWeight: '800', lineHeight: 30 },
    eyebrow: { color: theme.primary, fontSize: 13, letterSpacing: 1, fontWeight: '800' },
    body: { color: theme.text, fontSize: 15, lineHeight: 23 },
    caption: { color: theme.textSecondary, fontSize: 14, lineHeight: 22 },
    line: { backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1,
      borderRadius: 12, padding: 13 },
    warning: { color: theme.error, fontSize: 14, lineHeight: 22 },
    notice: { backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border,
      borderRadius: 12, padding: 14, gap: 7 },
    scannedPage: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 9 },
  });
  return <View style={{ gap: 14 }}>
    <Text style={styles.eyebrow}>SPPB • PÁGINA {page.printedPage} • REFERÊNCIA OFFLINE</Text>
    <Text style={styles.heading}>{page.title}</Text>
    <Text style={styles.caption}>{sppbSource.title} • Página {page.pdfPage} do PDF.</Text>
    <View style={styles.notice}>
      <Text style={styles.warning}>Prévia documental. Não utilize para registrar medições de pacientes, cronometração clínica, cálculo de pontos ou diagnóstico.</Text>
      {ambiguousGait && <Text style={styles.warning}>Atenção: há sinais de desigualdade não identificáveis com segurança no escaneamento da tabela de marcha. Não inferir limites nem calcular o escore.</Text>}
      {contradictoryChair && <Text style={styles.warning}>Atenção: as instruções impressas para levantar da cadeira uma vez são contraditórias. É necessária validação com o professor antes de criar regras automáticas.</Text>}
    </View>
    {sourceLines(page.sourceMarkdown).map((line, index) =>
      <View key={index} style={styles.line}>
        <Text style={styles.body}>{line}</Text>
      </View>,
    )}
    <Text style={styles.caption}>Imagem original da página {page.printedPage}. Deslize horizontalmente para conferir detalhes do documento.</Text>
    <ScrollView horizontal accessibilityLabel={`Imagem original SPPB página ${page.printedPage}`}>
      <View style={styles.scannedPage}>
        <Image source={{ uri: originalPageImages[page.printedPage] }}
          resizeMode="contain" accessibilityLabel={`Escaneamento original do SPPB, página ${page.printedPage}`}
          style={{ width: 540, height: 760 }} />
      </View>
    </ScrollView>
    <Text style={styles.warning}>Texto pendente de revisão visual. Não use dados reais de pacientes nesta demonstração.</Text>
  </View>;
}

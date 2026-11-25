import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { FreehandCanvas } from './FreehandCanvas';
import { figmaColors } from '../demo/figma-colors';
import { trailAnnotations, trailCanvas, trailNodes, type DrawStroke } from '../demo/visuospatial-drawing';

// React Native loads bundled static image assets through require().
// eslint-disable-next-line @typescript-eslint/no-require-imports
const officialMark = require('../../assets/branding/ari-sten-mark-original.png');

/** Primeiro item visuoespacial do MoCA: traçado alternado livre. */
export function VisuospatialTrail({
  onDrawingFocusChange,
  strokes,
  onStrokesChange,
}: {
  onDrawingFocusChange?: (active: boolean) => void;
  strokes?: readonly DrawStroke[];
  onStrokesChange?: (update: React.SetStateAction<readonly DrawStroke[]>) => void;
}) {
  const styles = useMemo(() => makeStyles(), []);

  return <View style={styles.container}>
    <View style={styles.header}>
      <Image source={officialMark} style={styles.logo} resizeMode="contain"
        accessibilityLabel="Logotipo oficial Ari Sten" />
      <View style={styles.headerText}>
        <Text style={styles.brand}>ari sten</Text>
        <Text style={styles.headerCaption}>AVALIAÇÃO FISIOTERAPÊUTICA</Text>
      </View>
      <View style={styles.chip}><Text style={styles.chipText}>EXERCÍCIO</Text></View>
    </View>

    <Text style={styles.title}>Conecte os círculos</Text>
    <Text style={styles.subtitle}>Siga as orientações do professor.</Text>
    <Text style={styles.subtitle}>Use a caneta ou o dedo para traçar.</Text>

    <FreehandCanvas
      width={trailCanvas.width}
      height={trailCanvas.height}
      accessibilityLabel="Área de desenho do traçado alternado"
      onDrawingFocusChange={onDrawingFocusChange}
      strokes={strokes}
      onStrokesChange={onStrokesChange}
      backgroundColor={figmaColors.header}
      borderColor={figmaColors.border}
      note="O risco permanece exatamente como foi feito: sem alinhar ou corrigir o traço."
    >
      {trailNodes.map(node => <View key={node.id} style={[
        styles.node,
        {
          left: node.x - trailCanvas.circleDiameter / 2,
          top: node.y - trailCanvas.circleDiameter / 2,
          width: trailCanvas.circleDiameter,
          height: trailCanvas.circleDiameter,
          borderRadius: trailCanvas.circleDiameter / 2,
        },
      ]}>
        <Text style={styles.nodeLabel}>{node.id}</Text>
      </View>)}
      {trailAnnotations.map(annotation => <Text key={annotation.id} style={[
        styles.annotation,
        { left: annotation.x, top: annotation.y },
      ]}>{annotation.label}</Text>)}
    </FreehandCanvas>

    <View style={styles.patientNote}>
      <Text style={styles.patientNoteTitle}>Para o paciente</Text>
      <Text style={styles.patientNoteText}>Ao terminar, devolva o celular ao professor.</Text>
    </View>
  </View>;
}

function makeStyles() {
  return StyleSheet.create({
    container: { gap: 10, backgroundColor: figmaColors.screen, borderRadius: 18, padding: 12 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logo: { width: 34, height: 34, borderRadius: 10, backgroundColor: figmaColors.header },
    headerText: { flex: 1, gap: 1 },
    brand: { color: figmaColors.ink, fontSize: 17, fontWeight: '800' },
    headerCaption: { color: figmaColors.muted, fontSize: 9, letterSpacing: 0.8 },
    chip: { backgroundColor: figmaColors.mint, borderRadius: 12, paddingHorizontal: 10,
      paddingVertical: 6 },
    chipText: { color: figmaColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
    title: { color: figmaColors.ink, fontSize: 22, fontWeight: '800', marginTop: 4 },
    subtitle: { color: figmaColors.muted, fontSize: 13, lineHeight: 19 },
    node: { position: 'absolute', alignItems: 'center', justifyContent: 'center',
      backgroundColor: figmaColors.header, borderColor: figmaColors.ink, borderWidth: 2 },
    nodeLabel: { color: figmaColors.ink, fontSize: 20, fontWeight: '800' },
    annotation: { position: 'absolute', color: figmaColors.muted, fontSize: 11, fontWeight: '700' },
    patientNote: { backgroundColor: figmaColors.mint, borderRadius: 12, padding: 12, gap: 3,
      alignSelf: 'stretch' },
    patientNoteTitle: { color: figmaColors.teal, fontSize: 12, fontWeight: '800' },
    patientNoteText: { color: figmaColors.ink, fontSize: 13, lineHeight: 19 },
  });
}

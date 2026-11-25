import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FreehandCanvas } from './FreehandCanvas';
import { figmaColors } from '../demo/figma-colors';
import {
  cubeDrawingCanvas,
  cubeModelCanvas,
  cubeModelLines,
  segmentGeometry,
  type DrawStroke,
} from '../demo/visuospatial-drawing';

// React Native loads bundled static image assets through require().
// eslint-disable-next-line @typescript-eslint/no-require-imports
const officialMark = require('../../assets/branding/ari-sten-mark-original.png');
const modelStroke = 2.3;

/** Segundo item visuoespacial do MoCA: cópia livre do cubo do modelo. */
export function VisuospatialCube({
  onDone,
  onDrawingFocusChange,
  strokes,
  onStrokesChange,
}: {
  onDone?: () => void;
  onDrawingFocusChange?: (active: boolean) => void;
  strokes?: readonly DrawStroke[];
  onStrokesChange?: (update: React.SetStateAction<readonly DrawStroke[]>) => void;
}) {
  const styles = useMemo(() => makeStyles(), []);
  const modelSegments = useMemo(() => cubeModelLines
    .map(line => ({ id: line.id, geometry: segmentGeometry(line.from, line.to, modelStroke) }))
    .filter((item): item is { id: string; geometry: NonNullable<ReturnType<typeof segmentGeometry>> } =>
      item.geometry !== null), []);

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

    <Text style={styles.title}>Copiar o cubo</Text>
    <Text style={styles.subtitle}>Peça ao paciente que reproduza o modelo.</Text>
    <Text style={styles.subtitle}>O paciente observa o modelo e desenha uma cópia.</Text>

    <View style={styles.modelCard}>
      <Text style={styles.modelLabel}>MODELO</Text>
      <View style={[styles.modelPaper, {
        width: cubeModelCanvas.width,
        height: cubeModelCanvas.height,
      }]}> 
        {modelSegments.map(item => <View
          key={item.id}
          style={[styles.modelLine, {
            left: item.geometry.left,
            top: item.geometry.top,
            width: item.geometry.width,
            height: modelStroke,
            transform: [{ rotate: `${item.geometry.angleDegrees}deg` }],
          }]}
        />)}
      </View>
    </View>

    <FreehandCanvas
      width={cubeDrawingCanvas.width}
      height={cubeDrawingCanvas.height}
      accessibilityLabel="Área de desenho do cubo"
      onDrawingFocusChange={onDrawingFocusChange}
      strokes={strokes}
      onStrokesChange={onStrokesChange}
      backgroundColor={figmaColors.header}
      borderColor={figmaColors.guide}
      note="Use a caneta ou o dedo. O traço permanece exatamente como foi feito: sem alinhar ou corrigir."
    />

    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Concluir desenho do cubo"
      onPress={onDone}
      disabled={!onDone}
      style={[styles.done, !onDone && styles.doneDisabled]}
    >
      <Text style={styles.doneText}>Concluir desenho</Text>
    </TouchableOpacity>

    <View style={styles.professorNote}>
      <Text style={styles.professorNoteText}>Guia e pontuação: apenas modo professor.</Text>
      <Text style={styles.professorNoteText}>Não exibir instruções clínicas ao paciente.</Text>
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
    chip: { backgroundColor: figmaColors.mint, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
    chipText: { color: figmaColors.teal, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
    title: { color: figmaColors.ink, fontSize: 22, fontWeight: '800', marginTop: 4 },
    subtitle: { color: figmaColors.muted, fontSize: 13, lineHeight: 19 },
    modelCard: { backgroundColor: figmaColors.panel, borderColor: figmaColors.border, borderWidth: 1,
      borderRadius: 14, padding: 12, gap: 4, alignItems: 'center', alignSelf: 'stretch' },
    modelLabel: { color: figmaColors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1,
      alignSelf: 'flex-start' },
    modelPaper: { position: 'relative' },
    modelLine: { position: 'absolute', borderRadius: modelStroke / 2, backgroundColor: figmaColors.ink },
    done: { backgroundColor: figmaColors.tealBright, borderRadius: 12, minHeight: 48,
      alignItems: 'center', justifyContent: 'center' },
    doneDisabled: { opacity: 0.5 },
    doneText: { color: figmaColors.header, fontSize: 15, fontWeight: '800' },
    professorNote: { backgroundColor: figmaColors.mint, borderRadius: 12, padding: 12, gap: 3,
      alignSelf: 'stretch' },
    professorNoteText: { color: figmaColors.teal, fontSize: 11, lineHeight: 17, fontWeight: '700' },
  });
}

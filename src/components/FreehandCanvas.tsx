import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { figmaColors } from '../demo/figma-colors';
import {
  appendPoints,
  removeLastStroke,
  startStroke,
  strokePieces,
  type DrawPoint,
  type DrawStroke,
} from '../demo/visuospatial-drawing';

const strokeThickness = 3;
const dotRadius = strokeThickness / 2;

interface FreehandCanvasProps {
  width: number;
  height: number;
  accessibilityLabel: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth?: number;
  note?: string;
  children?: React.ReactNode;
  /** Desliga o ScrollView externo enquanto o dedo/caneta está na superfície. */
  onDrawingFocusChange?: (active: boolean) => void;
  /** Traços vindos da sessão: o desenho continua aqui depois de trocar de aba. */
  strokes?: readonly DrawStroke[];
  onStrokesChange?: (update: React.SetStateAction<readonly DrawStroke[]>) => void;
}

/**
 * Superfície de desenho com caneta touch ou dedo. O overlay de responder fica
 * acima do modelo e captura o gesto antes do ScrollView externo.
 */
export function FreehandCanvas({
  width,
  height,
  accessibilityLabel,
  backgroundColor,
  borderColor,
  borderWidth = 1,
  note,
  children,
  onDrawingFocusChange,
  strokes: sessionStrokes,
  onStrokesChange,
}: FreehandCanvasProps) {
  const [localStrokes, setLocalStrokes] = useState<readonly DrawStroke[]>([]);
  const strokes = sessionStrokes ?? localStrokes;
  const activePointer = useRef<number | null>(null);
  const styles = useMemo(() => makeStyles(), []);
  useEffect(() => () => onDrawingFocusChange?.(false), [onDrawingFocusChange]);

  function setStrokes(update: React.SetStateAction<readonly DrawStroke[]>) {
    if (onStrokesChange) {
      onStrokesChange(update);
      return;
    }
    setLocalStrokes(update);
  }

  function pointFromTouch(touch: { locationX: number; locationY: number }): DrawPoint {
    return { x: touch.locationX, y: touch.locationY };
  }

  function beginStroke(event: GestureResponderEvent) {
    const touch = event.nativeEvent.changedTouches[0] ?? event.nativeEvent.touches[0];
    if (!touch) return;
    activePointer.current = touch.identifier;
    onDrawingFocusChange?.(true);
    setStrokes(current => startStroke(current, pointFromTouch(touch)));
  }

  function extendStroke(event: GestureResponderEvent) {
    const pointer = activePointer.current;
    if (pointer === null) return;
    const reported = event.nativeEvent.changedTouches.length > 0
      ? event.nativeEvent.changedTouches
      : event.nativeEvent.touches;
    const points = reported
      .filter(touch => touch.identifier === pointer)
      .map(pointFromTouch);
    if (points.length === 0) return;
    setStrokes(current => appendPoints(current, current.length - 1, points));
  }

  function endStroke() {
    activePointer.current = null;
    onDrawingFocusChange?.(false);
  }

  const drawnPieces = useMemo(() => strokes.flatMap((stroke, strokeIndex) => {
    const { dots, segments } = strokePieces(stroke, strokeThickness);
    return [
      ...dots.map((dot, dotIndex) => ({
        key: `ponto-${strokeIndex}-${dotIndex}`,
        style: {
          left: dot.x - dotRadius,
          top: dot.y - dotRadius,
          width: strokeThickness,
          height: strokeThickness,
          borderRadius: dotRadius,
          backgroundColor: figmaColors.ink,
        },
      })),
      ...segments.map((segment, segmentIndex) => ({
        key: `traco-${strokeIndex}-${segmentIndex}`,
        style: {
          left: segment.left,
          top: segment.top,
          width: segment.width,
          height: strokeThickness,
          borderRadius: dotRadius,
          backgroundColor: figmaColors.ink,
          transform: [{ rotate: `${segment.angleDegrees}deg` }],
        },
      })),
    ];
  }), [strokes]);

  return <View style={styles.wrapper}>
    <View style={[
      styles.paper,
      {
        width,
        height,
        backgroundColor,
        borderColor,
        borderWidth,
      },
    ]} accessibilityLabel={accessibilityLabel}>
      {children}
      {drawnPieces.map(piece => <View key={piece.key} style={[styles.ink, piece.style]} />)}
      <View
        collapsable={false}
        style={StyleSheet.absoluteFill}
        onStartShouldSetResponderCapture={() => true}
        onMoveShouldSetResponderCapture={() => true}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={beginStroke}
        onResponderMove={extendStroke}
        onResponderRelease={endStroke}
        onResponderTerminate={endStroke}
        onResponderTerminationRequest={() => false}
      />
    </View>
    {note ? <Text style={styles.note}>{note}</Text> : null}
    <View style={styles.actions}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Desfazer último traço"
        accessibilityState={{ disabled: strokes.length === 0 }}
        disabled={strokes.length === 0}
        onPress={() => setStrokes(current => removeLastStroke(current))}
        style={[styles.action, strokes.length === 0 && styles.actionDisabled]}
      >
        <Text style={styles.actionText}>Desfazer</Text>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Limpar todos os traços"
        accessibilityState={{ disabled: strokes.length === 0 }}
        disabled={strokes.length === 0}
        onPress={() => setStrokes([])}
        style={[styles.action, styles.actionPrimary, strokes.length === 0 && styles.actionDisabled]}
      >
        <Text style={[styles.actionText, styles.actionPrimaryText]}>Limpar</Text>
      </TouchableOpacity>
    </View>
  </View>;
}

function makeStyles() {
  return StyleSheet.create({
    wrapper: { gap: 12, alignItems: 'center' },
    paper: { borderRadius: 14, overflow: 'hidden' },
    ink: { position: 'absolute' },
    note: { color: figmaColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
    actions: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
    action: {
      flex: 1,
      minHeight: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: figmaColors.header,
      borderWidth: 1,
      borderColor: figmaColors.border,
    },
    actionPrimary: { backgroundColor: figmaColors.teal, borderColor: figmaColors.teal },
    actionDisabled: { opacity: 0.5 },
    actionText: { color: figmaColors.ink, fontSize: 14, fontWeight: '700' },
    actionPrimaryText: { color: figmaColors.header },
  });
}

import React, { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { silhouettesImageUri } from '../assessment/silhouettes-image';
import {
  clearSilhouetteDemo, loadSilhouetteDemo, saveSilhouetteDemo, type SilhouetteDemo,
} from '../db/silhouettes-demo';
import { getThemeColors, type ColorScheme } from '../theme/colors';

/**
 * Image-faithful, offline demonstration of the scanned nine silhouettes.
 * Only bounded fictitious selections are stored; no clinical record is created.
 */
export function SilhouettesDemo({ scheme }: { scheme: ColorScheme }) {
  const theme = getThemeColors(scheme);
  const [choices, setChoices] = useState<SilhouetteDemo>({ atual: null, ideal: null });
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'atual' | 'ideal'>('atual');

  useEffect(() => {
    let active = true;
    void loadSilhouetteDemo().then(value => {
      if (!active) return;
      setChoices(value);
      setPhase(value.atual !== null && value.ideal === null ? 'ideal' : 'atual');
      setReady(true);
    }).catch(() => {
      if (active) {
        setReady(true);
        setError('Não foi possível abrir os dados da demonstração.');
      }
    });
    return () => { active = false; };
  }, []);

  async function select(value: number) {
    if (!ready || saving) return;
    setSaving(true);
    setError(null);
    try {
      await saveSilhouetteDemo(phase, value);
      setChoices(prev => ({ ...prev, [phase]: value }));
      if (phase === 'atual') setPhase('ideal');
    } catch {
      setError('Não foi possível salvar a escolha no aparelho.');
    } finally {
      setSaving(false);
    }
  }

  async function reset() {
    if (saving) return;
    setSaving(true);
    try {
      await clearSilhouetteDemo();
      setChoices({ atual: null, ideal: null });
      setPhase('atual');
      setError(null);
    } catch {
      setError('Falha ao limpar a demonstração.');
    } finally {
      setSaving(false);
    }
  }

  const styles = StyleSheet.create({
    wrap: { gap: 16 },
    header: { fontSize: 23, fontWeight: '800', color: theme.text },
    body: { fontSize: 15, lineHeight: 23, color: theme.textSecondary },
    chip: { color: theme.primary, fontWeight: '800', fontSize: 13, letterSpacing: 0.8 },
    panel: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 18, padding: 18, gap: 14 },
    imageSurface: { backgroundColor: '#FFFFFF', borderRadius: 12, paddingVertical: 9 },
    numberedRow: { flexDirection: 'row', width: 720, justifyContent: 'space-around' },
    number: { color: theme.text, fontSize: 16, fontWeight: '700', minWidth: 28, textAlign: 'center' },
    choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    choice: { borderRadius: 12, borderWidth: 1, borderColor: theme.border, minWidth: 53, minHeight: 53, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.surface },
    selected: { borderColor: theme.primary, borderWidth: 2, backgroundColor: theme.background },
    choiceText: { fontSize: 19, color: theme.text, fontWeight: '800' },
    tabs: { flexDirection: 'row', gap: 10 },
    tab: { paddingVertical: 13, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: theme.border, flex: 1, alignItems: 'center' },
    tabActive: { backgroundColor: theme.primary, borderColor: theme.primary },
    tabText: { color: theme.text, fontWeight: '700' },
    tabActiveText: { color: theme.primaryText },
    warning: { color: theme.error, fontSize: 14, lineHeight: 21 },
  });

  return <View style={styles.wrap}>
    <Text style={styles.header}>Escala das nove silhuetas</Text>
    <Text style={styles.body}>Figuras originais do documento, página impressa 59. Da esquerda para a direita: silhuetas 1 a 9. Deslize a imagem horizontalmente para ampliar a visualização no celular.</Text>
    <View style={styles.panel}>
      <Text style={styles.chip}>VISUAL ORIGINAL • DEMONSTRAÇÃO SEM DADOS REAIS</Text>
      <ScrollView horizontal accessibilityLabel="Imagem original com nove silhuetas ordenadas do número 1 ao 9">
        <View style={styles.imageSurface}>
          <Image source={{ uri: silhouettesImageUri }} resizeMode="contain"
            style={{ width: 720, height: 166 }} accessibilityLabel="Nove silhuetas originais, da mais fina à mais larga" />
          <View style={styles.numberedRow}>
            {Array.from({ length: 9 }, (_, i) => <Text key={i} style={styles.number}>{i + 1}</Text>)}
          </View>
        </View>
      </ScrollView>
      <View style={styles.tabs}>
        {(['atual', 'ideal'] as const).map(key => <TouchableOpacity
          key={key} accessibilityRole="button" accessibilityState={{ selected: phase === key }}
          style={[styles.tab, phase === key && styles.tabActive]} onPress={() => setPhase(key)}>
          <Text style={[styles.tabText, phase === key && styles.tabActiveText]}>
            {key === 'atual' ? 'Corpo atual' : 'Corpo ideal'}
          </Text>
        </TouchableOpacity>)}
      </View>
      <Text style={styles.body}>{phase === 'atual'
        ? 'Na demonstração, escolha a figura que representa o corpo atual.'
        : 'Na demonstração, escolha a figura que representa o corpo desejado.'}</Text>
      <View style={styles.choiceRow}>
        {Array.from({ length: 9 }, (_, i) => i + 1).map(value => <TouchableOpacity
          key={value} accessibilityRole="button" accessibilityLabel={`Escolher silhueta ${value} para corpo ${phase}`}
          accessibilityState={{ selected: choices[phase] === value, disabled: !ready || saving }}
          disabled={!ready || saving}
          onPress={() => { void select(value); }}
          style={[styles.choice, choices[phase] === value && styles.selected]}>
          <Text style={styles.choiceText}>{value}</Text>
        </TouchableOpacity>)}
      </View>
      <Text style={styles.body}>Corpo atual: {choices.atual ?? 'não selecionado'} · Corpo ideal: {choices.ideal ?? 'não selecionado'}</Text>
      <Text style={styles.body}>{saving ? 'Salvando no aparelho…' : 'As escolhas de teste ficam somente neste dispositivo e podem ser alteradas.'}</Text>
      {error ? <Text accessibilityRole="alert" style={styles.warning}>{error}</Text> : null}
      <TouchableOpacity accessibilityRole="button" disabled={saving} onPress={() => { void reset(); }}
        style={styles.tab}><Text style={styles.tabText}>Limpar demonstração</Text></TouchableOpacity>
      <Text style={styles.warning}>Não utilize para avaliação de pacientes reais. A pontuação clínica e as observações permanecem desabilitadas até validação do instrumento e segurança LGPD.</Text>
    </View>
  </View>;
}

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { getDatabase } from '../db/patients';
import { loadProfessorProfile, saveProfessorProfile } from '../db/professor-profile';
import { getThemeColors, type ColorScheme } from '../theme/colors';

type State = 'loading' | 'ready' | 'saving' | 'error';

export function ProfessorProfileScreen({ scheme }: { scheme: ColorScheme }) {
  const theme = getThemeColors(scheme);
  const [state, setState] = useState<State>('loading');
  const [displayName, setDisplayName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const db = await getDatabase();
        const profile = await loadProfessorProfile(db);
        if (!active) return;
        setDisplayName(profile.displayName);
        setSpecialty(profile.specialty);
        setFeedback(null);
        setState('ready');
      } catch {
        if (active) {
          setFeedback('Não foi possível carregar o perfil local.');
          setState('error');
        }
      }
    }
    void load();
    return () => { active = false; };
  }, [reload]);

  async function save() {
    if (state !== 'ready') return;
    setState('saving');
    setFeedback(null);
    try {
      const db = await getDatabase();
      const profile = await saveProfessorProfile(db, { displayName, specialty });
      setDisplayName(profile.displayName);
      setSpecialty(profile.specialty);
      setFeedback('Perfil salvo somente neste dispositivo.');
      setState('ready');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Não foi possível salvar o perfil.');
      setState('ready');
    }
  }

  const styles = StyleSheet.create({
    card: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, padding: 20, borderRadius: 16, gap: 12 },
    title: { color: theme.text, fontSize: 21, fontWeight: '800' },
    label: { color: theme.text, fontSize: 15, fontWeight: '700' },
    body: { color: theme.textSecondary, fontSize: 14, lineHeight: 21 },
    field: { borderColor: theme.border, borderWidth: 1, borderRadius: 12, minHeight: 52, paddingHorizontal: 14, color: theme.text, backgroundColor: theme.background, fontSize: 16 },
    button: { backgroundColor: theme.primary, paddingHorizontal: 18, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 12, alignSelf: 'flex-start' },
    buttonText: { color: theme.primaryText, fontWeight: '700', fontSize: 15 },
  });

  return <View style={styles.card}>
    <Text style={styles.title}>Perfil do professor</Text>
    <Text style={styles.body}>Informações opcionais de exibição, armazenadas localmente. Não informe CPF, número de registro profissional, senhas ou dados clínicos.</Text>
    {state === 'loading' ? <ActivityIndicator color={theme.primary} accessibilityLabel="Carregando perfil" /> : null}
    {state === 'error' ? <TouchableOpacity accessibilityRole="button" style={styles.button}
      onPress={() => { setState('loading'); setReload(value => value + 1); }}>
      <Text style={styles.buttonText}>Tentar novamente</Text>
    </TouchableOpacity> : null}
    {(state === 'ready' || state === 'saving') ? <>
      <Text style={styles.label}>Nome de exibição</Text>
      <TextInput accessibilityLabel="Nome de exibição" style={styles.field}
        value={displayName} onChangeText={setDisplayName} maxLength={90}
        placeholder="Como deseja ser chamado?" placeholderTextColor={theme.textSecondary}
        editable={state !== 'saving'} />
      <Text style={styles.label}>Área profissional</Text>
      <TextInput accessibilityLabel="Área profissional" style={styles.field}
        value={specialty} onChangeText={setSpecialty} maxLength={90}
        placeholder="Ex.: Fisioterapia" placeholderTextColor={theme.textSecondary}
        editable={state !== 'saving'} />
      <TouchableOpacity accessibilityRole="button" style={styles.button}
        accessibilityState={{ disabled: state === 'saving' }}
        disabled={state === 'saving'} onPress={() => { void save(); }}>
        <Text style={styles.buttonText}>{state === 'saving' ? 'Salvando…' : 'Salvar perfil'}</Text>
      </TouchableOpacity>
    </> : null}
    {feedback ? <Text accessibilityRole="alert" style={styles.body}>{feedback}</Text> : null}
    <Text style={styles.body}>A proteção por senha/biometria e o backup criptografado ainda estão em desenvolvimento. Este perfil não é uma autenticação.</Text>
  </View>;
}

import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { ColorScheme } from '../theme/colors';
import { getThemeColors } from '../theme/colors';
import { createPatient, deletePatient, getDatabase, listPatients, updatePatient, type Patient } from '../db/patients';

type Props = { scheme: ColorScheme };
export default function PatientsPanel({ scheme }: Props) {
  const theme = getThemeColors(scheme);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const refresh = useCallback(async () => {
    const db = await getDatabase();
    setPatients(await listPatients(db));
  }, []);
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const db = await getDatabase();
        const result = await listPatients(db);
        if (active) setPatients(result);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Falha ao abrir banco local.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);
  async function save() {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const db = await getDatabase();
      const input = { fullName: name, birthDate: birthDate || null };
      if (editingId) await updatePatient(db, editingId, input);
      else await createPatient(db, input);
      await refresh();
      setName('');
      setBirthDate('');
      setEditingId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar.');
    } finally {
      setSaving(false);
    }
  }
  function startEdit(patient: Patient) {
    setEditingId(patient.id);
    setName(patient.fullName);
    setBirthDate(patient.birthDate ?? '');
    setError(null);
  }
  function confirmDelete(patient: Patient) {
    Alert.alert('Excluir cadastro?', 'Esta ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => {
        (async () => {
          try {
            setError(null);
            const db = await getDatabase();
            await deletePatient(db, patient.id);
            if (editingId === patient.id) { setEditingId(null); setName(''); setBirthDate(''); }
            await refresh();
          } catch (e) { setError(e instanceof Error ? e.message : 'Erro ao excluir.'); }
        })();
      } },
    ]);
  }
  const styles = StyleSheet.create({
    warning: { color: theme.error, fontSize: 14, lineHeight: 21 },
    card: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 16, padding: 20, gap: 12 },
    heading: { fontSize: 19, fontWeight: '700', color: theme.text },
    label: { fontSize: 14, color: theme.textSecondary },
    input: { borderColor: theme.border, borderWidth: 1, borderRadius: 10, minHeight: 48, paddingHorizontal: 12, color: theme.text, backgroundColor: theme.background },
    button: { backgroundColor: theme.primary, padding: 13, borderRadius: 10, alignSelf: 'flex-start' },
    buttonText: { color: theme.primaryText, fontWeight: '700' },
    smallButton: { padding: 9, borderColor: theme.border, borderWidth: 1, borderRadius: 9 },
    smallText: { color: theme.text },
    row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
    patient: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 5 },
    text: { color: theme.text },
    subtitle: { color: theme.textSecondary, fontSize: 13 },
  });
  const filtered = patients.filter(p => p.fullName.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <View style={{ gap: 16 }}>
    <Text style={styles.warning}>Versão de testes: o banco ainda não tem criptografia nem backup. Use somente dados fictícios, nunca informações reais de pacientes.</Text>
    <View style={styles.card}>
      <Text style={styles.heading}>{editingId ? 'Editar cadastro de teste' : 'Novo cadastro de teste'}</Text>
      <Text style={styles.label}>Nome (obrigatório)</Text>
      <TextInput accessibilityLabel="Nome" style={styles.input} value={name} onChangeText={setName} placeholder="Ex.: Paciente de teste" placeholderTextColor={theme.textSecondary} maxLength={160} />
      <Text style={styles.label}>Nascimento (AAAA-MM-DD, opcional)</Text>
      <TextInput accessibilityLabel="Data de nascimento" style={styles.input} value={birthDate} onChangeText={setBirthDate} placeholder="2000-01-31" placeholderTextColor={theme.textSecondary} keyboardType="numbers-and-punctuation" maxLength={10} />
      <View style={styles.row}>
        <TouchableOpacity accessibilityRole="button" disabled={saving || loading} onPress={save} style={[styles.button, (saving || loading) && { opacity: 0.5 }]}><Text style={styles.buttonText}>{saving ? 'Salvando…' : editingId ? 'Salvar edição' : 'Cadastrar'}</Text></TouchableOpacity>
        {editingId && <TouchableOpacity accessibilityRole="button" onPress={() => { setEditingId(null); setName(''); setBirthDate(''); }} style={styles.smallButton}><Text style={styles.smallText}>Cancelar edição</Text></TouchableOpacity>}
      </View>
      {error && <Text accessibilityRole="alert" style={styles.warning}>{error}</Text>}
    </View>
    <View style={styles.card}>
      <Text style={styles.heading}>Cadastros locais ({patients.length})</Text>
      <TextInput accessibilityLabel="Buscar pacientes" style={styles.input} value={query} onChangeText={setQuery} placeholder="Buscar por nome" placeholderTextColor={theme.textSecondary} />
      {loading ? <ActivityIndicator color={theme.primary} /> : filtered.length === 0 ? <Text style={styles.subtitle}>Nenhum cadastro encontrado.</Text> : filtered.map(patient => <View key={patient.id} style={styles.patient}>
        <Text style={styles.text}>{patient.fullName}</Text>
        <Text style={styles.subtitle}>{patient.birthDate ?? 'Nascimento não informado'}</Text>
        <View style={styles.row}>
          <TouchableOpacity accessibilityRole="button" onPress={() => startEdit(patient)} style={styles.smallButton}><Text style={styles.smallText}>Editar</Text></TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={() => confirmDelete(patient)} style={styles.smallButton}><Text style={styles.smallText}>Excluir</Text></TouchableOpacity>
        </View>
      </View>)}
    </View>
  </View>;
}

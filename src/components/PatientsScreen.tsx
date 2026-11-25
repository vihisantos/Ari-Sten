import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { createPatient, getDatabase, listPatients, type Patient } from '../db/patients';
import { PatientAssessmentScreen } from './PatientAssessmentScreen';
import { getThemeColors, type ColorScheme } from '../theme/colors';

type LoadState = 'loading' | 'ready' | 'error';

/**
 * Development-only synthetic patient list. Real identifiers must never be
 * entered until encryption, authentication and restore are validated.
 */
export function PatientsScreen({ scheme }: { scheme: ColorScheme }) {
  const theme = getThemeColors(scheme);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [search, setSearch] = useState('');
  const [state, setState] = useState<LoadState>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [creatingDemo, setCreatingDemo] = useState(false);

  async function addFictitiousPatient() {
    if (creatingDemo || state !== 'ready') return;
    setCreatingDemo(true);
    setMessage(null);
    try {
      const db = await getDatabase();
      await createPatient(db, { fullName: `Paciente fictício ${Date.now()}` });
      const data = await listPatients(db);
      setPatients(data);
      setMessage('Paciente de demonstração criado apenas para testes locais.');
    } catch {
      setMessage('Não foi possível criar o paciente de demonstração.');
    } finally {
      setCreatingDemo(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const db = await getDatabase();
        const data = await listPatients(db);
        if (!active) return;
        setPatients(data);
        setState('ready');
        setMessage(null);
      } catch {
        if (!active) return;
        setState('error');
        setMessage('Não foi possível abrir a lista local. Nenhum dado foi alterado.');
      }
    }
    void load();
    return () => { active = false; };
  }, [reload]);

  const matches = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-BR');
    return query
      ? patients.filter(patient => patient.fullName.toLocaleLowerCase('pt-BR').includes(query))
      : patients;
  }, [patients, search]);

  const styles = StyleSheet.create({
    title: { color: theme.text, fontSize: 31, fontWeight: '800' },
    subtitle: { color: theme.textSecondary, fontSize: 16, lineHeight: 24 },
    warning: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, padding: 20, borderRadius: 16, gap: 8 },
    warningTitle: { color: theme.text, fontSize: 18, fontWeight: '700' },
    warningBody: { color: theme.textSecondary, lineHeight: 22, fontSize: 15 },
    input: { backgroundColor: theme.surface, color: theme.text, borderWidth: 1, borderColor: theme.border, borderRadius: 12, minHeight: 52, paddingHorizontal: 16, fontSize: 16 },
    card: { borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, padding: 20, borderRadius: 16, gap: 8 },
    name: { color: theme.text, fontSize: 18, fontWeight: '700' },
    meta: { color: theme.textSecondary, fontSize: 14 },
    button: { backgroundColor: theme.primary, minHeight: 48, paddingHorizontal: 16, alignSelf: 'flex-start', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    buttonText: { color: theme.primaryText, fontWeight: '700' },
  });

  if (selectedPatient) return <PatientAssessmentScreen key={selectedPatient.id} patient={selectedPatient} scheme={scheme} onBack={() => setSelectedPatient(null)} />;

  return <>
    <Text style={styles.title}>Pacientes</Text>
    <Text style={styles.subtitle}>Consulta de registros armazenados somente neste dispositivo.</Text>
    <View style={styles.warning}>
      <Text style={styles.warningTitle}>Modo de demonstração</Text>
      <Text style={styles.warningBody}>
        A proteção nativa do banco e o bloqueio de acesso ainda exigem validação no Android. Não há backup restaurável.
        Não registre dados reais de pacientes. Você pode criar registros fictícios para testar o aplicativo.
      </Text>
      <TouchableOpacity accessibilityRole="button"
        accessibilityState={{ disabled: creatingDemo || state !== 'ready' }}
        disabled={creatingDemo || state !== 'ready'} style={[styles.button, (creatingDemo || state !== 'ready') && { opacity: 0.5 }]}
        onPress={() => { void addFictitiousPatient(); }}>
        <Text style={styles.buttonText}>{creatingDemo ? 'Criando exemplo…' : 'Adicionar paciente fictício'}</Text>
      </TouchableOpacity>
      {message && state === 'ready' ? <Text accessibilityRole="alert" style={styles.warningBody}>{message}</Text> : null}
    </View>
    <TextInput
      accessibilityLabel="Pesquisar pacientes por nome"
      placeholder="Pesquisar por nome"
      placeholderTextColor={theme.textSecondary}
      value={search}
      onChangeText={setSearch}
      autoCorrect={false}
      style={styles.input}
    />
    {state === 'loading' ? <View style={styles.card}>
      <ActivityIndicator color={theme.primary} accessibilityLabel="Carregando pacientes" />
      <Text style={styles.meta}>Carregando banco local…</Text>
    </View> : null}
    {state === 'error' ? <View style={styles.card}>
      <Text style={styles.warningTitle}>Falha ao carregar</Text>
      <Text style={styles.warningBody}>{message}</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => { setState('loading'); setReload(value => value + 1); }}>
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </TouchableOpacity>
    </View> : null}
    {state === 'ready' && matches.length === 0 ? <View style={styles.card}>
      <Text style={styles.warningTitle}>{search.trim() ? 'Nenhum resultado' : 'Nenhum paciente cadastrado'}</Text>
      <Text style={styles.warningBody}>
        {search.trim() ? 'Tente pesquisar por outro nome.' : 'Adicione um paciente fictício para conferir o funcionamento da lista.'}
      </Text>
    </View> : null}
    {state === 'ready' ? matches.map(patient => <View key={patient.id} style={styles.card}>
      <Text style={styles.name}>{patient.fullName}</Text>
      <Text style={styles.meta}>{patient.birthDate ? 'Nascimento: ' + patient.birthDate : 'Data de nascimento não informada'}</Text>
      <TouchableOpacity accessibilityRole="button" style={styles.button} onPress={() => setSelectedPatient(patient)}>
        <Text style={styles.buttonText}>Avaliações do paciente</Text>
      </TouchableOpacity>
    </View>) : null}
  </>;
}

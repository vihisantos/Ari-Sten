import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getDatabase, listPatients, type Patient } from '../db/patients';
import { getThemeColors, type ColorScheme } from '../theme/colors';

type LoadState = 'loading' | 'ready' | 'error';

/**
 * Read-only patient screen. Writing personally identifiable patient data remains
 * intentionally unavailable until encryption, local access control and backup
 * restore have passed review. Existing data can be inspected for migration QA.
 */
export function PatientsScreen({ scheme }: { scheme: ColorScheme }) {
  const theme = getThemeColors(scheme);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [state, setState] = useState<LoadState>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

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
    disabledButton: { backgroundColor: theme.border, paddingHorizontal: 18, minHeight: 48, borderRadius: 10, alignSelf: 'flex-start', justifyContent: 'center', opacity: 0.75 },
    disabledText: { color: theme.textSecondary, fontWeight: '700' },
  });

  return <>
    <Text style={styles.title}>Pacientes</Text>
    <Text style={styles.subtitle}>Consulta de registros armazenados somente neste dispositivo.</Text>
    <View style={styles.warning}>
      <Text style={styles.warningTitle}>Cadastro temporariamente bloqueado</Text>
      <Text style={styles.warningBody}>
        Esta versão não protege o banco com criptografia nem possui bloqueio de acesso e backup restaurável.
        Não registre dados reais de pacientes. O cadastro será liberado apenas após a validação de segurança.
      </Text>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: true }}
        disabled style={styles.disabledButton}>
        <Text style={styles.disabledText}>Cadastrar paciente (em breve)</Text>
      </TouchableOpacity>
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
        {search.trim() ? 'Tente pesquisar por outro nome.' : 'Os registros aparecerão aqui quando o cadastro seguro for habilitado.'}
      </Text>
    </View> : null}
    {state === 'ready' ? matches.map(patient => <View key={patient.id} style={styles.card}>
      <Text style={styles.name}>{patient.fullName}</Text>
      <Text style={styles.meta}>{patient.birthDate ? 'Nascimento: ' + patient.birthDate : 'Data de nascimento não informada'}</Text>
    </View>) : null}
  </>;
}

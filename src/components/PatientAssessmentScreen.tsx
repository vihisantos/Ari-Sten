import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDatabase, type Patient } from '../db/patients';
import { createAssessmentSession, listAssessmentSessions, saveAssessmentAnswer, clearAssessmentAnswer, saveAssessmentCursor, type AssessmentSession } from '../db/assessment-sessions';
import { loadPatientAssessmentSnapshot } from '../db/assessment-snapshot';
import { sociodemographicQuestions } from '../assessment/sociodemographic';
import { demoOptions, demoMultiSelect } from '../assessment/demo-options';
import { firstCursor, jumpTo, moveCursor, type AssessmentModule, type AssessmentCursor } from '../assessment/navigation';
import { getThemeColors, type ColorScheme } from '../theme/colors';

const VERSION = 'socio-qa-v1';
const MODULE = 'sociodemografico';
const protocol: AssessmentModule[] = [{ id: MODULE, title: 'Questionário sociodemográfico', items: sociodemographicQuestions.map(q => ({ id: q.id, title: q.sourceText, kind: 'question' })) }];

function validSelections(questionId: string, value: unknown): value is string[] {
  const q = sociodemographicQuestions.find(item => item.id === questionId);
  if (!q || !Array.isArray(value) || value.length === 0) return false;
  const options = demoOptions[q.number];
  return Boolean(options) && value.every(v => typeof v === 'string' && options.includes(v)) &&
    new Set(value).size === value.length && (demoMultiSelect.has(q.number) || value.length === 1);
}

/** First patient-bound QA instrument. Other instruments remain previews.
 * Only source-listed fixed alternatives; no clinical scoring or real patients. */
export function PatientAssessmentScreen({ patient, scheme, onBack }: { patient: Patient; scheme: ColorScheme; onBack: () => void }) {
  const theme = getThemeColors(scheme);
  const [sessions, setSessions] = useState<AssessmentSession[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [cursor, setCursor] = useState(() => firstCursor(protocol));
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(true);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const active = useRef(false);
  const working = useRef(true);
  const connection = useRef<SQLiteDatabase | null>(null);

  useEffect(() => {
    active.current = true;
    working.current = true;
    void (async () => {
      try {
        const db = await getDatabase();
        const list = await listAssessmentSessions(db, patient.id);
        if (!active.current || await getDatabase() !== db) return;
        connection.current = db;
        setSessions(list);
        setReady(true);
        setError('');
      } catch {
        if (active.current) { setReady(false); setError('Não foi possível carregar as avaliações.'); }
      } finally {
        if (active.current) { working.current = false; setBusy(false); }
      }
    })();
    return () => { active.current = false; connection.current = null; };
  }, [patient.id, reload]);

  async function getCurrent() {
    const db = await getDatabase();
    if (!active.current || db !== connection.current) throw new Error('Sessão revogada.');
    return db;
  }
  async function run(action: (db: SQLiteDatabase) => Promise<void>) {
    if (working.current || !ready) return;
    working.current = true;
    setBusy(true);
    setError('');
    try { await action(await getCurrent()); }
    catch { if (active.current) setError('Não foi possível concluir a operação. Tente novamente.'); }
    finally { if (active.current) { working.current = false; setBusy(false); } }
  }
  async function restore(db: SQLiteDatabase, id: string) {
    const snapshot = await loadPatientAssessmentSnapshot(db, patient.id, id);
    if (!snapshot || snapshot.session.protocolVersion !== VERSION) throw new Error('Protocolo incompatível.');
    const position = snapshot.session.cursor
      ? jumpTo(protocol, snapshot.session.cursor.moduleId, snapshot.session.cursor.itemId)
      : firstCursor(protocol);
    const stored: Record<string, string[]> = {};
    for (const answer of snapshot.answers) {
      if (answer.moduleId !== MODULE || answer.status !== 'answered' || !validSelections(answer.itemId, answer.value)) {
        throw new Error('Resposta incompatível.');
      }
      stored[answer.itemId] = answer.value;
    }
    await getCurrent();
    setAnswers(stored);
    setCursor(position);
    setSessionId(id);
  }
  function start() {
    void run(async db => {
      const created = await createAssessmentSession(db, patient.id, VERSION);
      await getCurrent();
      setSessions(previous => [created, ...previous]);
      await restore(db, created.id);
    });
  }
  function resume(id: string) { void run(db => restore(db, id)); }
  const question = sociodemographicQuestions.find(q => q.id === cursor.itemId);
  function navigate(target: AssessmentCursor) {
    if (!sessionId) return;
    void run(async db => {
      await saveAssessmentCursor(db, sessionId, target, protocol);
      await getCurrent();
      setCursor(target);
    });
  }
  function choose(value: string) {
    if (!question || !sessionId) return;
    const before = answers[question.id] ?? [];
    const selection = demoMultiSelect.has(question.number)
      ? before.includes(value) ? before.filter(v => v !== value) : [...before, value]
      : before.includes(value) ? [] : [value];
    void run(async db => {
      if (selection.length) {
        if (!validSelections(question.id, selection)) throw new Error('Opção inválida.');
        await saveAssessmentAnswer(db, sessionId, cursor, protocol, 'answered', selection);
      } else {
        await clearAssessmentAnswer(db, sessionId, cursor, protocol);
      }
      await getCurrent();
      setAnswers(previous => ({ ...previous, [question.id]: selection }));
    });
  }

  const styles = StyleSheet.create({
    card: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 16, padding: 20, gap: 12 },
    heading: { fontSize: 24, color: theme.text, fontWeight: '800' },
    body: { fontSize: 16, color: theme.text, lineHeight: 24 },
    muted: { fontSize: 14, color: theme.textSecondary, lineHeight: 21 },
    button: { padding: 14, borderRadius: 12, borderColor: theme.border, borderWidth: 1, minHeight: 48 },
    selected: { borderColor: theme.primary, borderWidth: 2 },
    disabled: { opacity: 0.45 },
    error: { color: theme.error, fontSize: 15 },
  });
  const previous = moveCursor(protocol, cursor, 'previous');
  const next = moveCursor(protocol, cursor, 'next');
  function button(label: string, action: () => void, disabled = busy, selected = false) {
    return <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled, selected }} disabled={disabled}
      onPress={action} style={[styles.button, disabled && styles.disabled, selected && styles.selected]}>
      <Text style={styles.body}>{label}</Text>
    </TouchableOpacity>;
  }
  return <View style={styles.card}>
    <Text style={styles.heading}>Avaliações do paciente</Text>
    <Text style={styles.body}>{patient.fullName}</Text>
    <Text style={styles.muted}>Homologação: somente dados fictícios. O questionário sociodemográfico salva alternativas no banco autenticado. Os demais instrumentos e campos livres ainda não foram integrados.</Text>
    {button('Voltar aos pacientes', onBack)}
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    {busy ? <Text style={styles.muted}>Processando…</Text> : null}
    {!ready && !busy ? button('Tentar novamente', () => { setBusy(true); setReload(v => v + 1); }) : null}
    {ready && !sessionId ? <>
      {button('Iniciar nova avaliação fictícia', start)}
      {sessions.filter(s => s.protocolVersion === VERSION).map(s => <View key={s.id}>
        {button('Retomar avaliação • ' + s.id.slice(0, 8), () => resume(s.id))}
        <Text style={styles.muted}>Última atualização: {new Date(s.updatedAt).toLocaleString('pt-BR')}</Text>
      </View>)}
    </> : null}
    {sessionId && question ? <>
      <Text style={styles.heading}>Questão {question.number} de {sociodemographicQuestions.length}</Text>
      <Text style={styles.body}>{question.sourceText}</Text>
      {demoOptions[question.number]?.map(option => <View key={option}>
        {button(option, () => choose(option), busy, (answers[question.id] ?? []).includes(option))}
      </View>) ?? <Text style={styles.muted}>Campo livre ainda não integrado nesta etapa.</Text>}
      <Text style={styles.muted}>{busy ? 'Salvando…' : 'A posição e as alternativas são persistidas localmente após cada ação bem-sucedida.'}</Text>
      {button('Anterior', () => { if (previous) navigate(previous); }, busy || !previous)}
      {button('Próxima', () => { if (next) navigate(next); }, busy || !next)}
    </> : null}
  </View>;
}

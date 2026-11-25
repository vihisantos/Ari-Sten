import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDatabase, type Patient } from '../db/patients';
import { createAssessmentSession, listAssessmentSessions, saveAssessmentAnswer, clearAssessmentAnswer, saveAssessmentCursor, type AssessmentSession } from '../db/assessment-sessions';
import { loadPatientAssessmentSnapshot } from '../db/assessment-snapshot';
import { sociodemographicQuestions } from '../assessment/sociodemographic';
import { demoOptions, demoMultiSelect } from '../assessment/demo-options';
import { socioFields, emptySocioAnswer, normalizeSocioAnswer, encodeSocioAnswer, decodeSocioAnswer, type SocioAnswer } from '../assessment/socio-qa-fields';
import { createAutosaveQueue, setAssessmentNavigationBlocked } from '../assessment/autosave-queue';
import { firstCursor, jumpTo, moveCursor, type AssessmentModule, type AssessmentCursor } from '../assessment/navigation';
import { getThemeColors, type ColorScheme } from '../theme/colors';

const VERSION = 'socio-qa-v1';
const MODULE = 'sociodemografico';
const protocol: AssessmentModule[] = [{ id: MODULE, title: 'Questionário sociodemográfico', items: sociodemographicQuestions.map(q => ({ id: q.id, title: q.sourceText, kind: 'question' })) }];

function validSelections(questionId: string, value: unknown): value is string[] {
  const q = sociodemographicQuestions.find(item => item.id === questionId);
  if (!q || !Array.isArray(value)) return false;
  if (value.length === 0) return true;
  const options = demoOptions[q.number];
  return Boolean(options) && value.every(v => typeof v === 'string' && options.includes(v)) &&
    new Set(value).size === value.length && (demoMultiSelect.has(q.number) || value.length === 1);
}

/** First patient-bound QA instrument. Other instruments remain previews.
 * Source-listed fields only; no clinical scoring or real patients. */
export function PatientAssessmentScreen({ patient, scheme, onBack }: { patient: Patient; scheme: ColorScheme; onBack: () => void }) {
  const theme = getThemeColors(scheme);
  const [sessions, setSessions] = useState<AssessmentSession[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [cursor, setCursor] = useState(() => firstCursor(protocol));
  const [answers, setAnswers] = useState<Record<string, SocioAnswer>>({});
  const [draftFields, setDraftFields] = useState<Record<string, string>>({});
  const draftRef = useRef<Record<string, string>>({});
  const [savingText, setSavingText] = useState(false);
  const [textFailed, setTextFailed] = useState(false);
  const [textQueue] = useState(() => createAutosaveQueue<SocioAnswer>());
  const owner = useRef({});
  const revision = useRef(0);
  const unsaved = useRef(false);
  function setDraft(value: Record<string, string>) { draftRef.current = value; setDraftFields(value); }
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
    return () => { active.current = false; connection.current = null; revision.current++; setAssessmentNavigationBlocked(owner.current, false); };
  }, [patient.id, reload]);

  async function getCurrent() {
    const db = await getDatabase();
    if (!active.current || db !== connection.current) throw new Error('Sessão revogada.');
    return db;
  }
  async function run(action: (db: SQLiteDatabase) => Promise<void>) {
    if (working.current || !ready || unsaved.current || textQueue.isPending()) return;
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
    const stored: Record<string, SocioAnswer> = {};
    for (const answer of snapshot.answers) {
      const q = sociodemographicQuestions.find(item => item.id === answer.itemId);
      if (!q || answer.moduleId !== MODULE || answer.status !== 'answered') throw new Error('Resposta incompatível.');
      const decoded = decodeSocioAnswer(q.number, answer.value);
      if (!validSelections(q.id, decoded.selections)) throw new Error('Resposta incompatível.');
      stored[answer.itemId] = decoded;
    }
    await getCurrent();
    setAnswers(stored);
    setDraft(stored[position.itemId]?.fields ?? {});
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
      setDraft(answers[target.itemId]?.fields ?? {});
      setCursor(target);
    });
  }
  const saved = question ? answers[question.id] ?? emptySocioAnswer() : emptySocioAnswer();
  const dirty = savingText || textFailed;

  function persist(selection: string[], fields: Record<string, string>) {
    if (!question || !sessionId) return;
    void run(async db => {
      if (!validSelections(question.id, selection)) throw new Error('Opção inválida.');
      const answer = normalizeSocioAnswer(question.number, selection, fields);
      if (answer.selections.length || Object.keys(answer.fields).length) {
        await saveAssessmentAnswer(db, sessionId, cursor, protocol, 'answered', encodeSocioAnswer(answer));
      } else {
        await clearAssessmentAnswer(db, sessionId, cursor, protocol);
      }
      await getCurrent();
      setAnswers(previous => ({ ...previous, [question.id]: answer }));
      setDraft(answer.fields);
    });
  }
  function saveText(fields: Record<string, string>) {
    if (!question || !sessionId || working.current || !ready || !connection.current) return;
    setDraft(fields);
    const answer = normalizeSocioAnswer(question.number, saved.selections, fields);
    const target = cursor;
    const id = sessionId;
    const dbAtEdit = connection.current;
    const ticket = ++revision.current;
    unsaved.current = true;
    setAssessmentNavigationBlocked(owner.current, true);
    setSavingText(true);
    setTextFailed(false);
    setError('');
    void textQueue.enqueue(answer, async snapshot => {
      const db = await getCurrent();
      if (db !== dbAtEdit) throw new Error('Sessão revogada.');
      if (snapshot.selections.length || Object.keys(snapshot.fields).length) {
        await saveAssessmentAnswer(db, id, target, protocol, 'answered', encodeSocioAnswer(snapshot));
      } else {
        await clearAssessmentAnswer(db, id, target, protocol);
      }
      await getCurrent();
      setAnswers(previous => ({ ...previous, [target.itemId]: snapshot }));
    }).then(() => {
      if (!active.current || revision.current !== ticket) return;
      unsaved.current = false;
      setAssessmentNavigationBlocked(owner.current, false);
      setSavingText(false);
      setTextFailed(false);
    }).catch(() => {
      if (!active.current || revision.current !== ticket) return;
      setSavingText(false);
      setTextFailed(true);
      setError('Não foi possível salvar o texto. Tente novamente antes de sair.');
    });
  }
  function discardUnsaved() {
    if (textQueue.isPending()) return;
    unsaved.current = false;
    setAssessmentNavigationBlocked(owner.current, false);
    setTextFailed(false);
    setError('');
    setDraft(saved.fields);
  }
  function choose(value: string) {
    if (!question || dirty || unsaved.current) return;
    const before = saved.selections;
    const selection = demoMultiSelect.has(question.number)
      ? before.includes(value) ? before.filter(v => v !== value) : [...before, value]
      : before.includes(value) ? [] : [value];
    persist(selection, saved.fields);
  }

  const styles = StyleSheet.create({
    card: { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 16, padding: 20, gap: 12 },
    heading: { fontSize: 24, color: theme.text, fontWeight: '800' },
    body: { fontSize: 16, color: theme.text, lineHeight: 24 },
    muted: { fontSize: 14, color: theme.textSecondary, lineHeight: 21 },
    button: { padding: 14, borderRadius: 12, borderColor: theme.border, borderWidth: 1, minHeight: 48 },
    selected: { borderColor: theme.primary, borderWidth: 2 },
    input: { borderWidth: 1, borderColor: theme.border, color: theme.text, padding: 12, minHeight: 48, borderRadius: 10 },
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
    <Text style={styles.muted}>Homologação: somente dados fictícios. O questionário sociodemográfico salva alternativas e campos digitados no banco autenticado. Outros instrumentos e dados de identificação complementar ainda não foram integrados.</Text>
    {button('Voltar aos pacientes', onBack, busy || dirty)}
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
        {button(option, () => choose(option), busy || dirty, saved.selections.includes(option))}
      </View>)}
      {socioFields(question.number, saved.selections).map(field => <View key={field.id} style={{ gap: 6 }}>
        <Text style={styles.body}>{field.label}</Text>
        <TextInput accessibilityLabel={field.label} style={styles.input} value={draftFields[field.id] ?? ''} maxLength={500}
          editable={!busy} keyboardType={field.keyboard} onChangeText={value => saveText({ ...draftRef.current, [field.id]: value })} />
      </View>)}
      {textFailed ? <>
        {button('Tentar salvar novamente', () => saveText(draftRef.current))}
        {button('Descartar alterações não salvas', discardUnsaved)}
      </> : null}
      <Text style={styles.muted}>{busy || savingText ? 'Salvando…' : textFailed ? 'Alteração não salva.' : 'Alterações salvas localmente.'}</Text>
      {button('Anterior', () => { if (previous) navigate(previous); }, busy || dirty || !previous)}
      {button('Próxima', () => { if (next) navigate(next); }, busy || dirty || !next)}
    </> : null}
  </View>;
}

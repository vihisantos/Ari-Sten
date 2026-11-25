import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { createLocalSession } from '../security/local-session';
import { authenticateWithAndroid } from '../security/native-authentication';
import { authenticateInForeground, revokeOnBackground } from '../security/foreground-authentication';

const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

/** UI gate only: database encryption, restore and native lifecycle tests remain required. */
export function LocalAccessGate({ children }: { children: ReactNode }) {
  const authenticating = useRef(false);
  const mounted = useRef(false);
  const [session] = useState(() => createLocalSession({
    authenticate: () => authenticateInForeground({
      authenticate: authenticateWithAndroid,
      isActive: () => AppState.currentState === 'active',
      isCurrent: () => mounted.current && authenticating.current,
      now: () => Date.now(),
      wait: ms => new Promise(resolve => setTimeout(resolve, ms)),
    }),
    now: () => Date.now(),
    idleTimeoutMs: IDLE_TIMEOUT_MS,
  }));
  const [unlocked, setUnlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') {
        revokeOnBackground(session, authenticating.current);
        setUnlocked(false);
      }
    });
    const interval = setInterval(() => {
      if (!session.isUnlocked()) setUnlocked(false);
    }, 500);
    return () => {
      mounted.current = false;
      session.lock();
      subscription.remove();
      clearInterval(interval);
    };
  }, [session]);

  async function unlock() {
    if (authenticating.current || AppState.currentState !== 'active') return;
    authenticating.current = true;
    setBusy(true);
    setMessage('');
    try {
      const accepted = await session.unlock();
      if (!mounted.current) return;
      const allowed = accepted && AppState.currentState === 'active' && session.isUnlocked();
      if (!allowed) session.lock();
      setUnlocked(allowed);
      if (!allowed) setMessage('Não foi possível desbloquear. Confira o bloqueio de tela do Android e tente novamente.');
    } finally {
      authenticating.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function activity() {
    if (!session.recordActivity()) setUnlocked(false);
  }

  if (unlocked) return <View style={styles.content} onTouchStart={activity} onTouchMove={activity} onTouchEnd={activity}>{children}</View>;

  return <SafeAreaView style={styles.root}>
    <View style={styles.panel}>
      <Text style={styles.title}>Ari Sten</Text>
      <Text style={styles.subtitle}>Aplicativo bloqueado</Text>
      <Text style={styles.body}>Use a autenticação do dispositivo para continuar. O aplicativo bloqueia ao sair ou após cinco minutos sem interação por toque.</Text>
      <Text style={styles.body}>Versão de desenvolvimento. Não utilize dados reais de pacientes.</Text>
      <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy}
        style={[styles.button, busy && { opacity: 0.6 }]} onPress={() => { void unlock(); }}>
        <Text style={styles.buttonText}>{busy ? 'Autenticando…' : 'Desbloquear'}</Text>
      </TouchableOpacity>
      {message ? <Text accessibilityRole="alert" style={styles.body}>{message}</Text> : null}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#003A4A', justifyContent: 'center', padding: 24 },
  content: { flex: 1 },
  panel: { maxWidth: 480, width: '100%', alignSelf: 'center', gap: 16, padding: 24, borderRadius: 20, backgroundColor: '#FFFFFF' },
  title: { fontSize: 32, fontWeight: '800', color: '#003A4A' },
  subtitle: { fontSize: 22, fontWeight: '700', color: '#003A4A' },
  body: { fontSize: 16, lineHeight: 24, color: '#334155' },
  button: { backgroundColor: '#003A4A', minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

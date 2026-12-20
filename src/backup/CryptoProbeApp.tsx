import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type ProbeResult = {
  name: string;
  status: 'passed' | 'failed';
  detail: string;
};

const NUL_PASSWORD = 'ari-prefix\0ari-suffix';
const PAYLOAD_TEXT = 'ARI STEN NATIVE CRYPTO QA — synthetic payload';

export default function CryptoProbeApp() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<ProbeResult[]>([]);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);

  async function runProbe() {
    if (running) return;
    setRunning(true);
    setResults([]);
    setElapsedMs(null);
    const startedAt = Date.now();
    const next: ProbeResult[] = [];
    const record = (name: string, status: ProbeResult['status'], detail: string) => {
      next.push({ name, status, detail });
      setResults([...next]);
    };

    try {
      // Load native modules only after the QA screen is visible. A native
      // provider initialization failure is shown here instead of killing startup.
      let crypto: typeof import('./crypto-spike');
      let nativeCrypto: typeof import('react-native-quick-crypto');
      try {
        [crypto, nativeCrypto] = await Promise.all([
          import('./crypto-spike'),
          import('react-native-quick-crypto'),
        ]);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        record('Carregamento do provider nativo', 'failed', detail);
        return;
      }

      const { encryptCryptoProbe, decryptCryptoProbe } = crypto;
      const { Buffer } = nativeCrypto;
      const payload = Buffer.from(PAYLOAD_TEXT, 'utf8');
      let envelope: import('./crypto-spike-core').CryptoSpikeEnvelope;

      try {
        envelope = await encryptCryptoProbe(NUL_PASSWORD, payload);
        const plaintext = await decryptCryptoProbe(NUL_PASSWORD, envelope);
        const matches = plaintext.length === payload.length && plaintext.every((byte, index) => byte === payload[index]);
        plaintext.fill(0);
        if (!matches) throw new Error('Payload divergente no round-trip.');
        record('Argon2id + AES-256-GCM', 'passed', 'Round-trip nativo com payload sintético.');
      } catch (error) {
        record('Argon2id + AES-256-GCM', 'failed', error instanceof Error ? error.message : 'Falha desconhecida.');
        return;
      } finally {
        payload.fill(0);
      }

      try {
        await decryptCryptoProbe('ari-prefix', envelope);
        record('Limite NUL da senha', 'failed', 'A senha truncada antes do byte NUL foi aceita.');
      } catch {
        record('Limite NUL da senha', 'passed', 'Senha sem o sufixo após NUL foi rejeitada.');
      }

      try {
        const changed = { ...envelope, tag: Buffer.alloc(16, 7).toString('base64') };
        await decryptCryptoProbe(NUL_PASSWORD, changed);
        record('Autenticação AES-GCM', 'failed', 'Tag adulterada foi aceita.');
      } catch {
        record('Autenticação AES-GCM', 'passed', 'Tag adulterada foi rejeitada.');
      }
    } catch (error) {
      record('Execução do teste', 'failed', error instanceof Error ? error.message : String(error));
    } finally {
      setElapsedMs(Date.now() - startedAt);
      setRunning(false);
    }
  }

  const passed = results.filter(result => result.status === 'passed').length;
  const failed = results.filter(result => result.status === 'failed').length;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>ARI STEN • HOMOLOGAÇÃO NATIVA</Text>
        <Text style={styles.title}>Crypto QA Probe</Text>
        <Text style={styles.description}>
          Tela temporária e exclusiva do build QA. Executa Argon2id e AES-256-GCM pelo
          provider nativo RNQC, sem abrir banco, arquivos, pacientes ou dados clínicos.
        </Text>
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>Somente dados sintéticos</Text>
          <Text style={styles.warningText}>
            Não use senhas reais nem informações de pacientes. Os parâmetros KDF são os
            candidatos da spike e podem consumir memória e bateria durante o teste.
          </Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityState={{ disabled: running }}
          disabled={running}
          onPress={runProbe}
          style={[styles.button, running && styles.buttonDisabled]}
        >
          <Text style={styles.buttonText}>{running ? 'Executando teste nativo…' : 'Executar testes nativos'}</Text>
        </TouchableOpacity>
        {results.length > 0 && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>Resultado: {passed} aprovados • {failed} falhas</Text>
            {results.map(result => (
              <View key={result.name} style={styles.resultRow}>
                <Text style={[styles.resultStatus, result.status === 'passed' ? styles.pass : styles.fail]}>
                  {result.status === 'passed' ? 'PASSOU' : 'FALHOU'}
                </Text>
                <View style={styles.resultCopy}>
                  <Text style={styles.resultName}>{result.name}</Text>
                  <Text style={styles.resultDetail}>{result.detail}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
        {elapsedMs !== null && <Text style={styles.elapsed}>Tempo total: {(elapsedMs / 1000).toFixed(2)} s</Text>}
        <Text style={styles.footer}>Build QA isolado • Nenhum dado é salvo ou enviado.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F7F8' },
  content: { padding: 24, gap: 16 },
  kicker: { color: '#147D83', fontSize: 12, fontWeight: '800', letterSpacing: 1.3 },
  title: { color: '#073B4C', fontSize: 30, fontWeight: '800' },
  description: { color: '#425B64', fontSize: 15, lineHeight: 23 },
  warning: { backgroundColor: '#FFF4D6', borderRadius: 14, padding: 16, gap: 6 },
  warningTitle: { color: '#754D00', fontSize: 15, fontWeight: '800' },
  warningText: { color: '#654E20', fontSize: 13, lineHeight: 20 },
  button: { backgroundColor: '#087F8C', borderRadius: 12, padding: 17, alignItems: 'center' },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  results: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, gap: 14 },
  sectionTitle: { color: '#073B4C', fontSize: 17, fontWeight: '800' },
  resultRow: { flexDirection: 'row', gap: 12, borderTopWidth: 1, borderTopColor: '#E5ECEE', paddingTop: 12 },
  resultStatus: { width: 62, fontSize: 11, fontWeight: '900' },
  pass: { color: '#18794E' },
  fail: { color: '#B42318' },
  resultCopy: { flex: 1, gap: 3 },
  resultName: { color: '#173D49', fontSize: 14, fontWeight: '800' },
  resultDetail: { color: '#52666D', fontSize: 13, lineHeight: 19 },
  elapsed: { color: '#425B64', fontSize: 13, fontWeight: '700' },
  footer: { color: '#70858B', fontSize: 12, textAlign: 'center', marginTop: 12 },
});

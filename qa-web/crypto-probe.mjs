const encoder = new TextEncoder();
const ITERATIONS = 210_000;
const PAYLOAD = 'ARI STEN QA WEB — synthetic payload only';
const PASSWORD = 'ari-prefix\0ari-suffix';

function bytesToBase64(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function deriveAesKey(subtle, password, salt, iterations) {
  const material = await subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Browser-only proof. It intentionally uses PBKDF2, not Argon2id.
 * No storage, network, patient data, or backend is involved.
 */
export async function runBrowserCryptoProbe({
  cryptoApi = globalThis.crypto,
  iterations = ITERATIONS,
  onResult = () => {},
} = {}) {
  if (!cryptoApi?.subtle || !cryptoApi?.getRandomValues) {
    throw new Error('Web Crypto API indisponível. Abra esta página em HTTPS ou localhost.');
  }
  if (!Number.isSafeInteger(iterations) || iterations < 10_000 || iterations > ITERATIONS) {
    throw new Error('Parâmetro de iterações fora do limite de QA.');
  }

  const results = [];
  const record = (name, status, detail) => {
    const result = { name, status, detail };
    results.push(result);
    onResult(result);
  };
  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const plaintext = encoder.encode(PAYLOAD);
  let envelope;

  try {
    try {
      const key = await deriveAesKey(cryptoApi.subtle, PASSWORD, salt, iterations);
      const additionalData = encoder.encode(`ARI-STEN-WEB-QA|1|PBKDF2-SHA256|${iterations}`);
      const ciphertext = await cryptoApi.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData, tagLength: 128 },
        key,
        plaintext,
      );
      envelope = {
        version: 1,
        kdf: 'PBKDF2-SHA-256',
        iterations,
        salt: salt.slice(),
        iv: iv.slice(),
        additionalData,
        ciphertext: new Uint8Array(ciphertext),
      };
      const recovered = await cryptoApi.subtle.decrypt(
        { name: 'AES-GCM', iv: envelope.iv, additionalData, tagLength: 128 },
        key,
        envelope.ciphertext,
      );
      const recoveredBytes = new Uint8Array(recovered);
      const matches = recoveredBytes.length === plaintext.length
        && recoveredBytes.every((byte, index) => byte === plaintext[index]);
      recoveredBytes.fill(0);
      if (!matches) throw new Error('O conteúdo recuperado não corresponde ao payload sintético.');
      record('Round-trip AES-256-GCM', 'passed', 'Payload sintético cifrado e recuperado sem divergências.');
    } catch (error) {
      record('Round-trip AES-256-GCM', 'failed', error instanceof Error ? error.message : String(error));
      return results;
    }

    try {
      const exactKey = await deriveAesKey(cryptoApi.subtle, PASSWORD, envelope.salt, iterations);
      const truncatedKey = await deriveAesKey(cryptoApi.subtle, 'ari-prefix', envelope.salt, iterations);
      const exact = await cryptoApi.subtle.decrypt(
        { name: 'AES-GCM', iv: envelope.iv, additionalData: envelope.additionalData, tagLength: 128 },
        exactKey,
        envelope.ciphertext,
      );
      new Uint8Array(exact).fill(0);
      let truncatedRejected = false;
      try {
        await cryptoApi.subtle.decrypt(
          { name: 'AES-GCM', iv: envelope.iv, additionalData: envelope.additionalData, tagLength: 128 },
          truncatedKey,
          envelope.ciphertext,
        );
      } catch {
        truncatedRejected = true;
      }
      if (!truncatedRejected) throw new Error('A senha truncada no byte NUL foi aceita.');
      record('Senha com byte NUL', 'passed', 'O sufixo após NUL é preservado; a senha truncada é rejeitada.');
    } catch (error) {
      record('Senha com byte NUL', 'failed', error instanceof Error ? error.message : String(error));
    }

    try {
      const key = await deriveAesKey(cryptoApi.subtle, PASSWORD, envelope.salt, iterations);
      const tampered = envelope.ciphertext.slice();
      tampered[tampered.length - 1] ^= 0x01;
      let rejected = false;
      try {
        await cryptoApi.subtle.decrypt(
          { name: 'AES-GCM', iv: envelope.iv, additionalData: envelope.additionalData, tagLength: 128 },
          key,
          tampered,
        );
      } catch {
        rejected = true;
      }
      if (!rejected) throw new Error('O ciphertext/tag adulterado foi aceito.');
      record('Rejeição de adulteração', 'passed', 'AES-GCM rejeitou o ciphertext/tag modificado.');
    } catch (error) {
      record('Rejeição de adulteração', 'failed', error instanceof Error ? error.message : String(error));
    }
    return results;
  } finally {
    plaintext.fill(0);
    salt.fill(0);
    iv.fill(0);
    if (envelope) {
      envelope.salt.fill(0);
      envelope.iv.fill(0);
      envelope.ciphertext.fill(0);
      envelope.additionalData.fill(0);
    }
  }
}

export const BROWSER_QA_ITERATIONS = ITERATIONS;

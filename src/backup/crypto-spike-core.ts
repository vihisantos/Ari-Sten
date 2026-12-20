export interface CryptoSpikeBuffer extends Uint8Array {
  toString(encoding?: string): string;
  fill(value: number): this;
}

export interface CryptoSpikeCipher {
  setAAD(data: CryptoSpikeBuffer): this;
  update(data: CryptoSpikeBuffer): CryptoSpikeBuffer;
  final(): CryptoSpikeBuffer;
  getAuthTag(): CryptoSpikeBuffer;
  setAuthTag(tag: CryptoSpikeBuffer): this;
}

export interface CryptoSpikeProvider {
  randomBytes(size: number): CryptoSpikeBuffer;
  from(value: string | Uint8Array, encoding?: string): CryptoSpikeBuffer;
  concat(values: readonly CryptoSpikeBuffer[]): CryptoSpikeBuffer;
  argon2(
    algorithm: string,
    params: {
      message: CryptoSpikeBuffer;
      nonce: CryptoSpikeBuffer;
      parallelism: number;
      tagLength: number;
      memory: number;
      passes: number;
    },
    callback: (error: Error | null, result: CryptoSpikeBuffer) => void,
  ): void;
  createCipheriv(
    algorithm: string,
    key: CryptoSpikeBuffer,
    iv: CryptoSpikeBuffer,
    options: { authTagLength: number },
  ): CryptoSpikeCipher;
  createDecipheriv(
    algorithm: string,
    key: CryptoSpikeBuffer,
    iv: CryptoSpikeBuffer,
    options: { authTagLength: number },
  ): CryptoSpikeCipher;
}

export interface CryptoSpikeKdfParameters {
  memoryKiB: number;
  passes: number;
  parallelism: number;
}

export interface QuickCryptoArgon2Parameters {
  pass: CryptoSpikeBuffer;
  salt: CryptoSpikeBuffer;
  memoryCost: number;
  timeCost: number;
  parallelism: number;
  hashLength: number;
}

/** Map the core's Node-style fields to react-native-quick-crypto's Argon2 API. */
export function toQuickCryptoArgon2Parameters(params: {
  message: CryptoSpikeBuffer;
  nonce: CryptoSpikeBuffer;
  memory: number;
  passes: number;
  parallelism: number;
  tagLength: number;
}): QuickCryptoArgon2Parameters {
  return {
    pass: params.message,
    salt: params.nonce,
    memoryCost: params.memory,
    timeCost: params.passes,
    parallelism: params.parallelism,
    hashLength: params.tagLength,
  };
}

export interface CryptoSpikeEnvelope {
  format: 'ARI-CRYPTO-SPIKE';
  version: 1;
  kdf: 'argon2id';
  memoryKiB: number;
  passes: number;
  parallelism: number;
  salt: string;
  iv: string;
  tag: string;
  ciphertext: string;
}

export const DEFAULT_SPIKE_KDF: Readonly<CryptoSpikeKdfParameters> = Object.freeze({
  memoryKiB: 65_536,
  passes: 3,
  parallelism: 4,
});

const SALT_BYTES = 16;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;
const MAX_PROBE_BYTES = 1024 * 1024;

function encodeHeader(envelope: Pick<
  CryptoSpikeEnvelope,
  'format' | 'version' | 'kdf' | 'memoryKiB' | 'passes' | 'parallelism' | 'salt' | 'iv'
>): string {
  return JSON.stringify([
    envelope.format,
    envelope.version,
    envelope.kdf,
    envelope.memoryKiB,
    envelope.passes,
    envelope.parallelism,
    envelope.salt,
    envelope.iv,
  ]);
}

function decodeBase64(
  provider: CryptoSpikeProvider,
  value: string,
  expectedLength: number,
  field: string,
): CryptoSpikeBuffer {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Invalid crypto probe ${field}`);
  }

  const decoded = provider.from(value, 'base64');
  if (
    decoded.length !== expectedLength ||
    decoded.toString('base64') !== value
  ) {
    throw new Error(`Invalid crypto probe ${field}`);
  }
  return decoded;
}

function validateEnvelope(
  envelope: CryptoSpikeEnvelope,
  parameters: CryptoSpikeKdfParameters,
): void {
  if (
    !envelope ||
    envelope.format !== 'ARI-CRYPTO-SPIKE' ||
    envelope.version !== 1 ||
    envelope.kdf !== 'argon2id' ||
    envelope.memoryKiB !== parameters.memoryKiB ||
    envelope.passes !== parameters.passes ||
    envelope.parallelism !== parameters.parallelism ||
    typeof envelope.ciphertext !== 'string' ||
    envelope.ciphertext.length > Math.ceil((MAX_PROBE_BYTES * 4) / 3) + 4
  ) {
    throw new Error('Unsupported or invalid crypto probe envelope');
  }
}

export function createCryptoSpike(
  provider: CryptoSpikeProvider,
  parameters: CryptoSpikeKdfParameters = DEFAULT_SPIKE_KDF,
) {
  if (
    parameters.memoryKiB < 8 * parameters.parallelism ||
    parameters.memoryKiB > 65_536 ||
    parameters.passes < 1 ||
    parameters.passes > 5 ||
    parameters.parallelism < 1 ||
    parameters.parallelism > 4
  ) {
    throw new Error('Crypto probe KDF parameters are outside the approved test bounds');
  }

  const deriveKey = (password: string, salt: CryptoSpikeBuffer) => {
    const message = provider.from(password, 'utf8');
    if (message.length < 1 || message.length > 1024) {
      message.fill(0);
      throw new Error('Crypto probe password must contain 1 to 1024 UTF-8 bytes');
    }

    return new Promise<CryptoSpikeBuffer>((resolve, reject) => {
      try {
        provider.argon2(
          'argon2id',
          {
            message,
            nonce: salt,
            parallelism: parameters.parallelism,
            tagLength: KEY_BYTES,
            memory: parameters.memoryKiB,
            passes: parameters.passes,
          },
          (error, key) => {
            if (error) reject(error);
            else resolve(key);
          },
        );
      } catch (error) {
        reject(error);
      }
    }).finally(() => message.fill(0));
  };

  return {
    async encryptProbe(password: string, plaintext: CryptoSpikeBuffer): Promise<CryptoSpikeEnvelope> {
      if (typeof password !== 'string' || password.length === 0) {
        throw new Error('A non-empty test password is required');
      }
      if (plaintext.length > MAX_PROBE_BYTES) {
        throw new Error('Crypto probe payload exceeds the 1 MiB test limit');
      }

      const salt = provider.randomBytes(SALT_BYTES);
      const iv = provider.randomBytes(IV_BYTES);
      const envelope: CryptoSpikeEnvelope = {
        format: 'ARI-CRYPTO-SPIKE',
        version: 1,
        kdf: 'argon2id',
        memoryKiB: parameters.memoryKiB,
        passes: parameters.passes,
        parallelism: parameters.parallelism,
        salt: salt.toString('base64'),
        iv: iv.toString('base64'),
        tag: '',
        ciphertext: '',
      };
      const key = await deriveKey(password, salt);

      try {
        const cipher = provider.createCipheriv('aes-256-gcm', key, iv, {
          authTagLength: TAG_BYTES,
        });
        cipher.setAAD(provider.from(encodeHeader(envelope), 'utf8'));
        const ciphertext = provider.concat([
          cipher.update(plaintext),
          cipher.final(),
        ]);
        envelope.ciphertext = ciphertext.toString('base64');
        envelope.tag = cipher.getAuthTag().toString('base64');
        return envelope;
      } finally {
        key.fill(0);
      }
    },

    async decryptProbe(password: string, envelope: CryptoSpikeEnvelope): Promise<CryptoSpikeBuffer> {
      validateEnvelope(envelope, parameters);
      if (typeof password !== 'string' || password.length === 0) {
        throw new Error('A non-empty test password is required');
      }

      const salt = decodeBase64(provider, envelope.salt, SALT_BYTES, 'salt');
      const iv = decodeBase64(provider, envelope.iv, IV_BYTES, 'iv');
      const tag = decodeBase64(provider, envelope.tag, TAG_BYTES, 'tag');
      const ciphertextLength = Math.floor((envelope.ciphertext.length * 3) / 4);
      if (ciphertextLength > MAX_PROBE_BYTES) {
        throw new Error('Crypto probe payload exceeds the 1 MiB test limit');
      }
      const ciphertext = provider.from(envelope.ciphertext, 'base64');
      if (ciphertext.toString('base64') !== envelope.ciphertext) {
        throw new Error('Invalid crypto probe ciphertext');
      }

      const key = await deriveKey(password, salt);
      try {
        const decipher = provider.createDecipheriv('aes-256-gcm', key, iv, {
          authTagLength: TAG_BYTES,
        });
        decipher.setAAD(provider.from(encodeHeader(envelope), 'utf8'));
        decipher.setAuthTag(tag);
        return provider.concat([decipher.update(ciphertext), decipher.final()]);
      } catch {
        throw new Error('Crypto probe authentication failed');
      } finally {
        key.fill(0);
      }
    },
  };
}

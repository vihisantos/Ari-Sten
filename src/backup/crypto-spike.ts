import QuickCrypto, { Buffer } from 'react-native-quick-crypto';
import {
  createCryptoSpike,
  DEFAULT_SPIKE_KDF,
  toQuickCryptoArgon2Parameters,
  type CryptoSpikeBuffer,
  type QuickCryptoArgon2Parameters,
} from './crypto-spike-core';

// RNQC's runtime accepts its own Argon2 option names, while its published
// TypeScript declaration still exposes Node's Argon2Params shape.
const quickCryptoArgon2 = QuickCrypto.argon2 as unknown as (
  algorithm: string,
  params: QuickCryptoArgon2Parameters,
  callback: (error: Error | null, result: CryptoSpikeBuffer) => void,
) => void;

const cryptoSpike = createCryptoSpike(
  {
    randomBytes: size => QuickCrypto.randomBytes(size),
    from: (value, encoding) => typeof value === 'string'
      ? Buffer.from(value, encoding)
      : Buffer.from(value),
    concat: values => Buffer.concat([...values]),
    argon2: (algorithm, params, callback) => quickCryptoArgon2(
      algorithm,
      toQuickCryptoArgon2Parameters(params),
      callback,
    ),
    createCipheriv: (algorithm, key, iv, options) =>
      QuickCrypto.createCipheriv(algorithm, key, iv, options),
    createDecipheriv: (algorithm, key, iv, options) =>
      QuickCrypto.createDecipheriv(algorithm, key, iv, options),
  },
  { ...DEFAULT_SPIKE_KDF },
);

export const encryptCryptoProbe = cryptoSpike.encryptProbe;
export const decryptCryptoProbe = cryptoSpike.decryptProbe;

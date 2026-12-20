import QuickCrypto, { Buffer } from 'react-native-quick-crypto';
import {
  createCryptoSpike,
  DEFAULT_SPIKE_KDF,
  toQuickCryptoArgon2Parameters,
} from './crypto-spike-core';

const cryptoSpike = createCryptoSpike(
  {
    randomBytes: size => QuickCrypto.randomBytes(size),
    from: (value, encoding) => typeof value === 'string'
      ? Buffer.from(value, encoding)
      : Buffer.from(value),
    concat: values => Buffer.concat([...values]),
    argon2: (algorithm, params, callback) => QuickCrypto.argon2(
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

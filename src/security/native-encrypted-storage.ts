import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import { createDeviceKeyProvider, type DatabasePresence } from './device-key-lifecycle';
import { initializeKeyedConnection } from './sqlcipher-native';
import { createEncryptedStorage } from './encrypted-storage';

// Dedicated identity: never open or convert the existing plaintext demo file.
const DATABASE_NAME = 'ari-sten-secure-v1.db';
const KEY_NAME = 'ari-sten.secure-v1.database-key';
const secureOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  // Device auth is an independent UI gate. Do not bind recovery to enrollment
  // changes; the platform keystore still protects the secret at rest.
  requireAuthentication: false,
};

function databaseDirectory(): string {
  if (!FileSystem.documentDirectory) throw new Error('Diretório privado indisponível.');
  return FileSystem.documentDirectory;
}

async function databasePresence(): Promise<DatabasePresence> {
  try {
    // Listing the existing app-private directory must succeed. An I/O failure
    // cannot be interpreted as a missing DB. Include WAL/journal sidecars.
    const entries = await FileSystem.readDirectoryAsync(databaseDirectory());
    return entries.some(name => name === DATABASE_NAME || name.startsWith(DATABASE_NAME + '-'))
      ? 'present' : 'absent';
  } catch {
    return 'unknown';
  }
}

const keys = createDeviceKeyProvider({
  async readSecret() {
    if (!await SecureStore.isAvailableAsync()) throw new Error('Armazenamento seguro indisponível.');
    return SecureStore.getItemAsync(KEY_NAME, secureOptions);
  },
  writeSecret: secret => SecureStore.setItemAsync(KEY_NAME, secret, secureOptions),
  databasePresence,
  randomBytes: length => Crypto.getRandomBytesAsync(length),
});

const storage = createEncryptedStorage({
  getKey: () => keys.getOrCreate(),
  open: () => SQLite.openDatabaseAsync(DATABASE_NAME, { useNewConnection: true }, databaseDirectory()),
  initialize: initializeKeyedConnection,
  close: db => db.closeAsync(),
});

/** Native-only foundation. Call from the authenticated DB lifecycle, never from Expo Go.
 * The caller owns the handle and must close it when access is revoked.
 * Still requires physical Android validation; no clinical use yet.
 */
export function openNativeEncryptedDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (process.env.EXPO_PUBLIC_ARI_DEMO === '1') {
    return Promise.reject(new Error('Armazenamento clínico indisponível na demonstração.'));
  }
  return storage.open();
}

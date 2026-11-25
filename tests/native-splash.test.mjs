/* global process */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { URL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8')).expo;
const configFile = fileURLToPath(new URL('../app.config.js', import.meta.url));
const dependency = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('official splash config plugin uses original logo and brand color', () => {
  const image = './assets/branding/ari-sten-mark-original.png';
  assert.ok(existsSync(new URL('../assets/branding/ari-sten-mark-original.png', import.meta.url)));
  const plugin = app.plugins.find(p => Array.isArray(p) && p[0] === 'expo-splash-screen');
  assert.ok(plugin, 'official Expo splash config plugin must be configured');
  assert.equal(plugin[1].image, image);
  assert.equal(plugin[1].backgroundColor, '#003A4A');
  assert.equal(plugin[1].resizeMode, 'contain');
  assert.equal(plugin[1].imageWidth, 200);
  assert.deepEqual(plugin[1].dark, { image, backgroundColor: '#003A4A' });
  assert.equal(dependency.dependencies['expo-splash-screen'], '~58.0.14');
  assert.equal(app.splash, undefined);
  assert.equal(app.ios.splash, undefined);
  assert.equal(app.android.splash, undefined);
});
test('clinical SQLCipher stays enabled and Expo Go demo isolates native plugins', () => {
  assert.deepEqual(app.plugins.find(p => Array.isArray(p) && p[0] === 'expo-sqlite'), ['expo-sqlite', { useSQLCipher: true }]);
  assert.deepEqual(app.plugins.find(p => Array.isArray(p) && p[0] === 'expo-secure-store'), ['expo-secure-store', { configureAndroidBackup: false }]);
  assert.equal(app.android.allowBackup, false);
  const previous = process.env.EXPO_PUBLIC_ARI_DEMO;
  try {
    process.env.EXPO_PUBLIC_ARI_DEMO = '1';
    delete require.cache[require.resolve(configFile)];
    const demo = require(configFile).expo;
    assert.deepEqual(demo.plugins, []);
    process.env.EXPO_PUBLIC_ARI_DEMO = '0';
    delete require.cache[require.resolve(configFile)];
    const clinical = require(configFile).expo;
    assert.deepEqual(clinical.plugins, app.plugins);
  } finally {
    if (previous === undefined) delete process.env.EXPO_PUBLIC_ARI_DEMO;
    else process.env.EXPO_PUBLIC_ARI_DEMO = previous;
    delete require.cache[require.resolve(configFile)];
  }
});

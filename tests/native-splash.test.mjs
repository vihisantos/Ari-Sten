import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { URL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = new URL('../', import.meta.url);
const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8')).expo;
const configPath = new URL('../app.config.js', import.meta.url);

test('splash uses original bundled branding on both platforms', () => {
  const image = './assets/branding/ari-sten-mark-original.png';
  assert.ok(existsSync(new URL('../assets/branding/ari-sten-mark-original.png', import.meta.url)));
  for (const splash of [app.splash, app.ios.splash, app.android.splash]) {
    assert.equal(splash.image, image);
    assert.equal(splash.backgroundColor, '#003A4A');
    assert.equal(splash.resizeMode, 'contain');
  }
});
test('clinical SQLCipher remains enabled and Expo Go demo inherits branding', () => {
  assert.deepEqual(app.plugins[0], ['expo-sqlite', { useSQLCipher: true }]);
  const previous = process.env.EXPO_PUBLIC_ARI_DEMO;
  try {
    process.env.EXPO_PUBLIC_ARI_DEMO = '1';
    delete require.cache[require.resolve(configPath.pathname)];
    const demo = require(configPath.pathname).expo;
    assert.equal(demo.splash.backgroundColor, '#003A4A');
    assert.deepEqual(demo.plugins, []);
    process.env.EXPO_PUBLIC_ARI_DEMO = '0';
    delete require.cache[require.resolve(configPath.pathname)];
    const clinical = require(configPath.pathname).expo;
    assert.deepEqual(clinical.plugins, app.plugins);
    assert.deepEqual(clinical.splash, app.splash);
  } finally {
    if (previous === undefined) delete process.env.EXPO_PUBLIC_ARI_DEMO;
    else process.env.EXPO_PUBLIC_ARI_DEMO = previous;
    delete require.cache[require.resolve(configPath.pathname)];
  }
});

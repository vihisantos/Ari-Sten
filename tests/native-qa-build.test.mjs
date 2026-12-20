import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { URL, fileURLToPath } from 'node:url';
import process from 'node:process';

const root = fileURLToPath(new URL('../', import.meta.url));
const profiles = JSON.parse(readFileSync(new URL('../eas.json', import.meta.url), 'utf8')).build;
function config(demo, qa) {
  return JSON.parse(execFileSync(process.execPath, ['-e', "console.log(JSON.stringify(require('./app.config.js').expo))"], {
    cwd: root, encoding: 'utf8', env: { ...process.env, EXPO_PUBLIC_ARI_DEMO: demo, ARI_NATIVE_QA: qa },
  }));
}
test('native QA produces an internal APK with native plugins and separate identity', () => {
  const qa = profiles['native-qa'];
  assert.equal(qa.distribution, 'internal');
  assert.equal(qa.android.buildType, 'apk');
  assert.deepEqual(qa.env, { EXPO_PUBLIC_ARI_DEMO: '0', ARI_NATIVE_QA: '1' });
  const native = config('0', '1');
  const production = config('0', '0');
  assert.equal(native.android.package, 'com.vihisantos.aristen.qa');
  assert.notEqual(native.android.package, production.android.package);
  assert.equal(native.ios.bundleIdentifier, 'com.vihisantos.aristen.qa');
  assert.notEqual(native.ios.bundleIdentifier, production.ios.bundleIdentifier);
  assert.equal(native.android.allowBackup, false);
  assert.equal(native.extra.qaOnly, true);
  assert.deepEqual(native.plugins.filter(p => p !== 'react-native-quick-crypto'), production.plugins);
  assert.ok(native.plugins.includes('react-native-quick-crypto'));
  assert.ok(!production.plugins.includes('react-native-quick-crypto'));
  assert.deepEqual(native.plugins.find(p => Array.isArray(p) && p[0] === 'expo-sqlite'), ['expo-sqlite', { useSQLCipher: true }]);
  assert.ok(native.plugins.some(p => Array.isArray(p) && p[0] === 'expo-secure-store'));
  assert.equal(native.slug, production.slug);
  const prodAutolink = JSON.parse(execFileSync(process.execPath, ['-e', "console.log(JSON.stringify(require('./react-native.config.js')))"], {
    cwd: root, encoding: 'utf8', env: { ...process.env, ARI_NATIVE_QA: '0' },
  }));
  for (const name of ['react-native-quick-crypto', 'react-native-nitro-modules', 'react-native-quick-base64']) {
    assert.equal(prodAutolink.dependencies[name].platforms.android, null);
    assert.equal(prodAutolink.dependencies[name].platforms.ios, null);
  }
  const qaAutolink = execFileSync(process.execPath, ['-e', "console.log(JSON.stringify(require('./react-native.config.js')))"], {
    cwd: root, encoding: 'utf8', env: { ...process.env, ARI_NATIVE_QA: '1' },
  });
  assert.deepEqual(JSON.parse(qaAutolink), {});
  assert.equal(native.extra.eas.projectId, production.extra.eas.projectId);
});
test('demo and production remain isolated', () => {
  const demo = config('1', '0');
  assert.equal(demo.android.package, 'com.vihisantos.aristen.demo');
  assert.deepEqual(demo.plugins, []);
  assert.equal(profiles.preview.env.EXPO_PUBLIC_ARI_DEMO, '1');
  assert.equal(profiles.production.env.EXPO_PUBLIC_ARI_DEMO, '0');
});


test('Android QA artifact is a standalone release APK, not a Metro-dependent debug build', () => {
  const workflow = readFileSync(new URL('../.github/workflows/android-crypto-spike.yml', import.meta.url), 'utf8');
  assert.match(workflow, /:app:assembleRelease/);
  assert.ok(workflow.includes('android/app/build/outputs/apk/release/app-release.apk'));
  assert.doesNotMatch(workflow, /:app:assembleDebug/);
  assert.ok(!workflow.includes('android/app/build/outputs/apk/debug/app-debug.apk'));
});

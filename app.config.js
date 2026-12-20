/* global require, process, module */
/* eslint-disable @typescript-eslint/no-require-imports -- Expo config is CommonJS */
// Production maintains SQLCipher. Expo Go demo and native QA stay isolated.
const original = require('./app.json').expo;
const demo = process.env.EXPO_PUBLIC_ARI_DEMO === '1';
const nativeQa = process.env.ARI_NATIVE_QA === '1';
if (demo && nativeQa) throw new Error('Demo e homologação nativa são mutuamente exclusivas.');
const splashPlugin = (original.plugins || []).find(
  plugin => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen',
);
module.exports = {
  expo: demo
    ? {
        ...original,
        name: 'Ari Sten Demo',
        // O slug EAS deve corresponder ao projeto vinculado (ari-sten).
        // Pacote exclusivo da demonstração: nunca colide com o clínico no dispositivo.
        android: { ...(original.android || {}), package: 'com.vihisantos.aristen.demo' },
        plugins: [],
        extra: { ...(original.extra || {}), demoOnly: true },
      }
    : nativeQa
      ? {
          ...original,
          name: 'Ari Sten QA',
          scheme: 'aristen-qa',
          android: { ...(original.android || {}), package: 'com.vihisantos.aristen.qa' },
          ios: { ...(original.ios || {}), bundleIdentifier: 'com.vihisantos.aristen.qa' },
          // QA não inicializa banco clínico/SQLCipher nem SecureStore.
          // O provider de crypto é carregado sob demanda, após a tela aparecer.
          plugins: [...(splashPlugin ? [splashPlugin] : []), 'react-native-quick-crypto'],
          extra: { ...(original.extra || {}), qaOnly: true },
      }
      : original,
};

/* global require, process, module */
/* eslint-disable @typescript-eslint/no-require-imports -- Expo config is CommonJS */
// Production maintains original SQLCipher plugin. Expo Go demo uses bundled APIs.
const original = require('./app.json').expo;
const demo = process.env.EXPO_PUBLIC_ARI_DEMO === '1';
module.exports = {
  expo: demo
    ? {
        ...original,
        name: 'Ari Sten Demo',
        // O slug EAS deve corresponder ao projeto vinculado (ari-sten).
        // Pacote exclusivo da demonstração: nunca colide com o clínico no dispositivo.
        android: { ...(original.android || {}), package: 'com.vihisantos.aristen.demo' },
        // Sem plugins nativos (SQLCipher/splash) no build Expo Go demo.
        plugins: [],
        extra: { ...(original.extra || {}), demoOnly: true },
      }
    : original,
};

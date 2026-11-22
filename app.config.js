/* global require, process, module */
// Production maintains original SQLCipher plugin. Expo Go demo uses bundled APIs.
const original = require('./app.json').expo;
const demo = process.env.EXPO_PUBLIC_ARI_DEMO === '1';
module.exports = {
  expo: demo
    ? { ...original, name: 'Ari Sten Demo', slug: 'ari-sten-demo',
        plugins: [], extra: { ...(original.extra || {}), demoOnly: true } }
    : original,
};

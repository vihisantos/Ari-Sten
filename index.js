/* global require, process */
/* eslint-disable @typescript-eslint/no-require-imports -- Metro conditional entrypoint uses synchronous require */
import { registerRootComponent } from 'expo';

// QA crypto probe is a standalone entrypoint: it never mounts clinical routes.
// EXPO_PUBLIC_ARI_NATIVE_QA is injected only in the native-qa build workflow.
const App = process.env.EXPO_PUBLIC_ARI_NATIVE_QA === '1'
  ? require('./src/backup/CryptoProbeApp').default
  : process.env.EXPO_PUBLIC_ARI_DEMO === '1'
    ? require('./AppExpoGo').default
    : require('./App').default;

registerRootComponent(App);

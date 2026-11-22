/* global require, process */
/* eslint-disable @typescript-eslint/no-require-imports -- Metro conditional entrypoint uses synchronous require */
import { registerRootComponent } from 'expo';

// Demo uses a separate entrypoint without clinical patient routes.
// The clinical app remains the default unless the developer sets the flag.
const App = process.env.EXPO_PUBLIC_ARI_DEMO === '1'
  ? require('./AppExpoGo').default
  : require('./App').default;

registerRootComponent(App);

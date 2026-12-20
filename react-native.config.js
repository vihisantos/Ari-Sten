/* global process, module */
/**
 * RN autolinking scans installed packages even when an Expo config plugin is
 * conditionally omitted. Explicitly disable the spike's native modules in
 * production/demo; only the native-qa profile may autolink them.
 */
const nativeQa = process.env.ARI_NATIVE_QA === '1';

module.exports = nativeQa
  ? {}
  : {
      dependencies: {
        'react-native-quick-crypto': { platforms: { android: null, ios: null } },
        'react-native-nitro-modules': { platforms: { android: null, ios: null } },
        'react-native-quick-base64': { platforms: { android: null, ios: null } },
      },
    };

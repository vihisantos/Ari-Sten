import * as LocalAuthentication from 'expo-local-authentication';
import { authenticateDevice } from './device-auth-policy';

export function authenticateWithAndroid(): Promise<boolean> {
  return authenticateDevice(options => LocalAuthentication.authenticateAsync(options));
}

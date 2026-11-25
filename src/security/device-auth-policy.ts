/** The system authenticator owns all credentials; never collect a PIN in JS. */
export const deviceAuthOptions = {
  promptMessage: 'Desbloquear Ari Sten',
  cancelLabel: 'Cancelar',
  fallbackLabel: 'Usar bloqueio do dispositivo',
  disableDeviceFallback: false,
  biometricsSecurityLevel: 'strong',
} as const;

export async function authenticateDevice(
  authenticate: (options: typeof deviceAuthOptions) => Promise<{ success: boolean }>,
): Promise<boolean> {
  try {
    return (await authenticate(deviceAuthOptions)).success === true;
  } catch {
    // Do not expose native details or unlock on unavailable authentication.
    return false;
  }
}

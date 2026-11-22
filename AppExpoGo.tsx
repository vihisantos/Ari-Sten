import React from 'react';
import { AppDemo } from './src/demo/AppDemo';

/**
 * Expo Go-only entrypoint selected by EXPO_PUBLIC_ARI_DEMO=1.
 * Renders the complete visual demo with fictional data only.
 * Não use dados reais de pacientes: nenhum repositório clínico é montado aqui.
 */
export default function AppExpoGo() {
  return <AppDemo />;
}

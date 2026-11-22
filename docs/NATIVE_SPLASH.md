# Splash do Ari Sten — Android e iOS

**Imagem:** `assets/branding/ari-sten-mark-original.png` — a marca original, sem gerar ou redesenhar o logo.
**Fundo:** `#003A4A`, em telas claras e escuras.
**Escala:** `contain` para evitar cortes no logotipo.

A entrada é dividida em duas partes:
1. **Splash nativa estática**: configuração `expo.splash`, `expo.ios.splash` e `expo.android.splash` no `app.json`. Exibida pelo sistema antes do React Native nas compilações nativas que suportam a configuração.
2. **Home animada**: `WelcomeHero` em React Native, já usada no app clínico e no Expo Go Demo. Não bloqueia interação nem coleta dados.

## Como verificar

No Windows PowerShell:
```powershell
npm ci
npm run typecheck
npm run lint
npm test
npx expo config --type public
```

Para conferir a **splash nativa real**, é necessário gerar uma nova build de distribuição Android/iOS depois da alteração. No Expo Go, a tela de abertura é controlada pelo próprio Expo Go e pode mostrar seu ícone em vez da imagem; não serve como teste fiel da splash do produto. Uma alteração de configuração não muda um APK já instalado.

**Limitação de implementação:** usa configuração `splash` nativa legada do Expo para evitar introduzir uma dependência sem atualizar o `package-lock.json` neste ciclo. A documentação do Expo SDK 58 recomenda migrar para o config plugin `expo-splash-screen` (requer instalar o pacote e atualizar o lockfile) antes de depender dessa API em futuros SDKs.

Nenhum registro de paciente, permissão, rede ou backend foi alterado. A configuração clínica preserva SQLCipher. A versão Expo Go é exclusivamente para demonstração sem dados reais.

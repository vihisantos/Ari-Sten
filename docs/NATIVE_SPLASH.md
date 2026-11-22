# Splash nativa do Ari Sten — Android e iOS

A configuração oficial usa o config plugin **`expo-splash-screen` 58.0.14**, compatível com Expo SDK 58, em `app.json`. O npm lockfile foi atualizado.

- **Logo:** `assets/branding/ari-sten-mark-original.png`, preservando a marca original.
- **Fundo claro e escuro:** `#003A4A`.
- **Tamanho:** `imageWidth: 200`, `resizeMode: contain`, para não cortar a imagem.
- A versão clínica conserva o plugin SQLCipher. A versão Expo Go de demonstração não carrega plugins nativos nem permite pacientes reais.

O sistema mostra uma **splash nativa estática**, depois a Home pode mostrar o **WelcomeHero** com animação. A biblioteca oferece opções de saída da splash, mas não há atraso artificial na inicialização.

## Verificação

```powershell
npm ci
npx expo install --check
npm run typecheck
npm run lint
npm test
npx expo config --type public
```

É necessário **gerar uma nova build nativa** iOS/Android para visualizar os efeitos do plugin. **Expo Go não reproduz fielmente a splash**: o aplicativo pode mostrar o ícone padrão em vez da imagem. Validação visual final em release build continua pendente.

Não adicionamos serviços de rede nem acesso a pacientes. A configuração legada `expo.splash`, `expo.ios.splash` e `expo.android.splash` foi removida.

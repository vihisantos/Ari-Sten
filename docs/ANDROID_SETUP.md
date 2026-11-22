# MVP Android — primeiros passos

- Executar `npm install` para instalar as dependências.
- Executar `npm run typecheck`, `npm run lint` e `npm test`.
- Executar `npm run android` com emulador Android configurado.
- O aplicativo inicial apenas demonstra temas claro/escuro; **não** armazena dados de pacientes.
- Ícone estrela original aprovado em PNG e adaptive icon ainda precisam ser incluídos nos assets do Android.
- A geração de APK instalável será configurada em PR independente e validada em tablet Android.
- A versão dos pacotes deve ser reconciliada com `npx expo install --check` e travada com package-lock antes de aceitar o merge.

# Teste do Ari Sten no iPhone com Expo Go

Esta modalidade usa o **Expo Go**, não um development build. O plugin SQLCipher permanece na configuração clínica e é retirado apenas do modo de demonstração. Não use dados reais de pacientes: o SQLite de demonstração não oferece as garantias da base clínica protegida.

## Windows PowerShell

1. Instale Node.js 24+, Git e o Expo Go no iPhone pela App Store.
2. No computador com acesso ao repositório privado:

```powershell
git clone https://github.com/vihisantos/Ari-Sten.git
cd Ari-Sten
git checkout feat/expo-go-iphone-demo
npm ci
$env:EXPO_PUBLIC_ARI_DEMO = "1"
npx expo start --go --tunnel --clear
```

3. Com o servidor em execução, abra o **Expo Go** no iPhone e leia o QR exibido no terminal. Se o túnel pedir dependência ngrok, siga a instrução do Expo. O computador deve continuar ligado.
4. Toque em **Abrir demonstração**, navegue pelo índice, teste as 27 perguntas e a escala de nove silhuetas com respostas inventadas.
5. Ao terminar: `Ctrl+C` e `Remove-Item Env:EXPO_PUBLIC_ARI_DEMO`.

O **GitHub não gera nem hospeda um QR Expo Go permanente**. Precisamos iniciar o servidor localmente para produzir o código de acesso. A versão do Expo Go no iPhone precisa suportar o SDK Expo 58 deste projeto; caso contrário, será preciso atualizar compatibilidades ou usar um development build.

### Proteções
- Flag `EXPO_PUBLIC_ARI_DEMO=1`: entrada isolada, sem telas de pacientes e sem prontuário.
- No modo normal a configuração clínica SQLCipher é mantida.
- Não há dados pessoais, anexos, backup nem cálculos clínicos na prévia.
- Persistência das respostas fictícias em arquivos SQLite locais de demonstração.
- CI verde não substitui teste físico no iPhone.

Dependências: PR #34 (nove silhuetas) e issue #19 (segurança clínica).

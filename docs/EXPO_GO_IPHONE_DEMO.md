# Teste do Ari Sten no iPhone com Expo Go

Esta modalidade usa o **Expo Go**, não um development build. O plugin SQLCipher permanece na configuração clínica e é retirado apenas do modo de demonstração. Não use dados reais de pacientes: o SQLite de demonstração não oferece as garantias da base clínica protegida.

## Windows PowerShell

1. Instale Node.js 24+, Git e o Expo Go no iPhone pela App Store.
2. No computador com acesso ao repositório privado:

```powershell
git clone https://github.com/vihisantos/Ari-Sten.git
cd Ari-Sten
git checkout feat/expo-go-full-demo
npm ci
$env:EXPO_PUBLIC_ARI_DEMO = "1"
npx expo start --go --tunnel --clear
```

3. Com o servidor em execução, abra o **Expo Go** no iPhone e leia o QR exibido no terminal. Se o túnel pedir dependência ngrok, siga a instrução do Expo. O computador deve continuar ligado.
4. Toque em **Abrir demonstração**. A navbar flutuante tem cinco destinos com ícone e texto sempre visíveis; no canto direito do cabeçalho, o botão de tema alterna claro/escuro e a bolha de foto abre o perfil fictício do professor, com **Voltar** ao destino anterior. Em **Avaliações**, use o cabeçalho com progresso, o índice de seções sob demanda e o rodapé **Voltar / Continuar** para percorrer os 12 módulos. Cada seção é dividida em quadros curtos e adaptativos ao tamanho da tela; listas longas e materiais originais ficam em um quadro próprio. Preencha campos de texto, seleções e datas com respostas inventadas; as respostas ficam em memória enquanto a demonstração está aberta e o foco do teclado é preservado durante a digitação.
5. Ao terminar: `Ctrl+C` e `Remove-Item Env:EXPO_PUBLIC_ARI_DEMO`.

O **GitHub não gera nem hospeda um QR Expo Go permanente**. Precisamos iniciar o servidor localmente para produzir o código de acesso. A versão do Expo Go no iPhone precisa suportar o SDK Expo 58 deste projeto; caso contrário, será preciso atualizar compatibilidades ou usar um development build.

### Proteções
- Flag `EXPO_PUBLIC_ARI_DEMO=1`: entrada isolada, sem telas de pacientes e sem prontuário.
- No modo normal a configuração clínica SQLCipher é mantida.
- Perguntas, alternativas e regras vêm dos catálogos originais; a demonstração não inventa escores, interpretações nem validações clínicas.
- Módulos ainda não transcritos aparecem como **em desenvolvimento**.
- Respostas fictícias dos formulários ficam somente em memória; não há dados pessoais, backup, prontuário nem persistência identificável.
- CI verde não substitui teste físico no iPhone.

Dependências: PR #34 (nove silhuetas) e issue #19 (segurança clínica).

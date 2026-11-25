# Teste do Ari Sten no iPhone com Expo Go

Esta modalidade usa o **Expo Go**, não um development build. O plugin SQLCipher permanece na configuração clínica e é retirado apenas do modo de demonstração. Não use dados reais de pacientes: o SQLite de demonstração não oferece as garantias da base clínica protegida.

## Windows PowerShell

1. Instale Node.js 24+, Git e o Expo Go no iPhone pela App Store.
2. No computador com acesso ao repositório privado:

```powershell
git clone https://github.com/vihisantos/Ari-Sten.git
cd Ari-Sten
git checkout feat/demo-retomada-indicador
npm ci
$env:EXPO_PUBLIC_ARI_DEMO = "1"
npx expo start --go --tunnel --clear
```

3. Com o servidor em execução, abra o **Expo Go** no iPhone e leia o QR exibido no terminal. Se o túnel pedir dependência ngrok, siga a instrução do Expo. O computador deve continuar ligado.
4. Toque em **Abrir demonstração**. A navbar flutuante tem cinco destinos com ícone e texto sempre visíveis; no canto direito do cabeçalho, o botão de tema alterna claro/escuro e a bolha de foto abre o perfil fictício do professor, com **Voltar** ao destino anterior. Em **Pacientes**, a lista começa vazia: toque em **Novo paciente** para informar o nome e percorrer o questionário sociodemográfico em quadros curtos, com campos de linha, data de nascimento com barras automáticas antes da idade calculada sozinha, sugestões de religião e campos que aparecem ao escolher **Outro** ou informar quantidade de filhos. Tabagismo e álcool também são encadeados: **Já fumou no passado?** só aparece quando **Fuma atualmente?** é **Não**, e um **Sim** em tabagismo passado ou bebida alcoólica abre o campo de tempo. Ao concluir, toque em **Escolher módulo**: os 12 módulos aparecem como cards e você define por onde a avaliação começa. A sequência segue a ordem original até o último módulo e termina em **Termos e encerramento**, com duas confirmações antes de **Concluir avaliação**. Use o cabeçalho com progresso, o índice de seções sob demanda e o rodapé **Voltar / Continuar** para navegar pelos quadros. Se sair da aba **Avaliações** e voltar, a avaliação retoma exatamente o módulo, a seção, o quadro, o progresso e os desenhos já feitos; apenas **Novo paciente**, escolher outro módulo inicial ou **Refazer avaliação** reiniciam esse progresso. A posição vertical do `ScrollView` também é guardada: ao voltar de **Início**, **Pacientes**, **Histórico**, **Ajustes** ou do perfil, a tela retoma o mesmo ponto depois que o conteúdo foi medido; avançar ou voltar de quadro continua indo ao topo. O cartão **Continuar avaliação** mostra módulo, seção e quadro, e o seletor de módulos repete o aviso quando há avaliação aberta; sem avaliação em andamento, **Avaliações** mostra apenas o estado vazio. Se o celular for rotacionado, o quadro é recalculado para manter visível o mesmo campo/groupo de perguntas, preservando respostas e riscos. Não informe dados reais: as respostas desaparecem ao fechar o aplicativo e o foco do teclado é preservado durante a digitação.
5. Assim que o nome é digitado, aparece a ficha do paciente no lugar de “Paciente de demonstração” dos SVGs, com os status **EM ANDAMENTO** e **Rascunho local** dentro do cartão. O mesmo cartão em memória ganha nascimento, idade calculada, sexo, religião e demais dados automaticamente, sem gravação externa. O cabeçalho azul permanece limpo, só com a marca e “Avaliação fisioterapêutica”. No módulo **MoCA**, a seção visuoespacial começa com **Conecte os círculos** e **Copiar o cubo**: use caneta touch ou dedo. As coordenadas brutas de cada movimento são mantidas na ordem em que chegaram — sem alinhar, suavizar, snapar ou interpolar —, então um risco torto permanece torto. **Desfazer** remove só o último risco e **Limpar** apaga todos; o `ScrollView` fica bloqueado enquanto o dedo/caneta está na área de desenho.
6. Ao terminar: `Ctrl+C` e `Remove-Item Env:EXPO_PUBLIC_ARI_DEMO`.

O **GitHub não gera nem hospeda um QR Expo Go permanente**. Precisamos iniciar o servidor localmente para produzir o código de acesso. A versão do Expo Go no iPhone precisa suportar o SDK Expo 58 deste projeto; caso contrário, será preciso atualizar compatibilidades ou usar um development build.

### Proteções
- Flag `EXPO_PUBLIC_ARI_DEMO=1`: entrada isolada, sem telas clínicas de pacientes e sem prontuário.
- No modo normal a configuração clínica SQLCipher é mantida.
- Perguntas, alternativas e regras vêm dos catálogos originais; a demonstração não inventa escores, interpretações nem validações clínicas. Os enunciados sociodemográficos são apenas reformatados para a tela em `src/demo/question-presentation.ts`, sem alterar o catálogo clínico transcrito.
- Módulos ainda não transcritos aparecem como **em desenvolvimento**.
- Os SVGs enviados no Figma foram movidos para `assets/demo/`; o traçado e o cubo usam o logo oficial e as cores lidas dos arquivos. A prévia original `MocaPreview` continua somente leitura: os exercícios interativos ficam na demo e não calculam pontuação, diagnóstico ou envio.
- Pacientes e respostas criados na demonstração ficam somente em memória; não há banco, backup, prontuário nem persistência identificável.
- CI verde não substitui teste físico no iPhone.

Dependências: PR #34 (nove silhuetas) e issue #19 (segurança clínica).

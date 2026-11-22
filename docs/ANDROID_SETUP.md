# MVP Android — interface de tablet (PR de UI)

- Executar `npm ci`, `npm run typecheck`, `npm run lint` e `npm test`.
- Executar `npm run android` em um tablet ou emulador Android configurado.
- A tela agora apresenta uma navegação demonstrativa: Início, Pacientes, Avaliações, Histórico e Configurações.
- Larguras a partir de 800 pontos usam navegação lateral; abaixo disso, cabeçalho e barra inferior. O layout se adapta à rotação do tablet.
- O logo transparente oficial (`assets/branding/ari-sten-mark-original.png`) aparece no cabeçalho e está configurado como foreground do ícone adaptativo Android. O recorte do ícone precisa ser verificado no dispositivo real.
- **Ainda não há cadastro, banco de dados de pacientes, autenticação nem persistência**. Não inserir dados clínicos nesta versão.
- O próximo módulo é banco de dados local criptografado/seguro, fluxo de formulário fiel ao PDF e backup local/exportado. Deve ser entregue em PRs separadas.
- A geração de APK instalável continua pendente de configuração e validação em dispositivo Android.

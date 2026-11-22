# Ari Sten — módulo sociodemográfico: mapeamento e design (Issue #6)

## Estado da fonte
**Pendente de conferência do PDF original de 23 páginas.** O repositório documenta apenas que o questionário sociodemográfico ocupa as páginas 1–2 e envolve identificação, dados pessoais, situação familiar/social, condições econômicas, saúde percebida, hábitos e observações. Esta especificação **não reproduz perguntas, ordem, alternativas ou obrigatoriedade não confirmadas**. Não inventar formulações clínicas.

## Contrato do instrumento
Cada item confirmado no PDF receberá:
- `id` estável, `moduleId: 'sociodemografico'`, `sourcePage` (1 ou 2), `sourceOrder`, `sourceText` fiel, tipo de campo e suas alternativas literalmente conferidas;
- condição de exibição, instruções, validação proporcional e regra de não aplicabilidade **somente** se previstas na fonte;
- estado de resposta separado de valor: `pending`, `answered`, `skipped`, `not_applicable` (quando admitido);
- versão do instrumento, registro da conferência e evidência da página correspondente.

Não transferir automaticamente todos os itens do questionário para a tabela `patients`; informações da avaliação pertencem a `assessment`/`answers`, com privacidade e persistência próprias (Issue #5 e #19).

## Estrutura de interface para tablet

**Cabeçalho permanente**: marca oficial, nome da avaliação, identificação fictícia na demonstração, indicador offline e progresso. Evitar mostrar nomes reais em capturas de tela ou logs.

**Corpo da pergunta**: etiqueta discreta de módulo, número e título; enunciado legível (24–28 px no tablet, adaptativo em celulares), instrução contextual e controle de resposta apropriado (seleção única/múltipla, campo de texto, número, data) conforme a fonte.

**Rodapé de navegação**: botões `Anterior`, `Índice` e `Próxima` acessíveis, com `Pular` como ação distinta. Teclas e alvos de toque com dimensão mínima de 48 dp. Não exigir preencher item anterior para saltar a outro.

**Índice lateral em telas largas**: módulos expansíveis, questões com estado de preenchimento, início em qualquer item. Em tela estreita, usar índice em tela dedicada ou painel sobreposto. As áreas de toque e o foco devem funcionar com TalkBack.

**Visual**: usar a paleta existente de `src/theme/colors.ts` (azul-petróleo, turquesa, superfícies claras/escuras) e a logo aprovada; contraste suficiente, sem usar apenas cor para representar o status, nenhuma cor vermelha para questão apenas pendente.

**Estados**: carregando, ausência de questões mapeadas, erro de leitura, salvo localmente / salvando / falha ao salvar. Não exibir “Salvo” sem confirmação de gravação. Bloquear dados reais até conclusão da Issue #19.

## Gate antes de liberar formulário
1. Ter acesso às páginas 1–2 do PDF original e registrar cada questão/alternativa sem paráfrase.
2. Conferência cruzada do inventário de perguntas com a fonte e testes de cobertura e ordem.
3. Revisão visual em tablet retrato/paisagem e celular, navegação por toque e acessibilidade.
4. Implementar autosave e retomada atômica na Issue #5; validar em Android offline.
5. Implementar bloqueio, criptografia e backup seguro da Issue #19 antes de inserir informações de pacientes reais.

**Esta etapa entrega a fundação de design e do mapeamento; não afirma que o questionário foi transcrito nem que está habilitado para pacientes reais.**

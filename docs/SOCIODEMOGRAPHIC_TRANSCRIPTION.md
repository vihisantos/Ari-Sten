# Questionário sociodemográfico — transcrição de trabalho (#6)

## Fonte identificada

- Arquivo do usuário: `ANEXOS_TRANSCRICAO_FIEL.md` no Google Drive, ID `12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv`
- Documento de origem declarado na transcrição: `Documento Escaneado 3(1).pdf`
- 23 páginas no documento; o **módulo 1** corresponde às páginas 1–2 do PDF (43–44 impressas).
- O arquivo Markdown é **transcrição manual assistida**, não conferência clínica/científica. Os fac-símiles citados em `imagens/pagina_01.jpg` e `imagens/pagina_02.jpg` ainda não foram localizados no Drive.

## Estado nesta PR

- Catálogo versionável com **27 perguntas numeradas**, IDs estáveis `socio-q01` a `socio-q27`, enunciado e alternativas transcritos como uma única cadeia literal `sourceText`, seção e página.
- Seções: dados pessoais, situação familiar/social, condições econômicas, saúde percebida e hábitos/estilo de vida.
- Identificação do participante (código, data da entrevista, instituição, entrevistador), observações livres e observação ética documentadas separadamente; **ainda não são campos de entrada**.
- A prévia de Avaliações permite navegar com Anterior, Próxima, Índice e salto para questões do primeiro módulo. Após a questão 27, avança para o módulo MoCA, que continua placeholder não clínico.
- Nenhuma questão é automaticamente corrigida, reformulada ou convertida em pontuação. Questões com alternativa, resposta complementar e marcação múltipla conservam o texto do Markdown, sem inferir tipos de entrada que possam alterar o instrumento.
- **Somente leitura, sem salvamento/edição de respostas ou dados reais.** O SQLite para sessões existe, mas a UI permanece sem ligação de escrita enquanto a proteção da Issue #19 não for concluída.

## Critérios ainda pendentes da Issue #6

1. Recuperar e conferir as duas imagens fac-símile para validar cada pergunta, grafia, opções e formatação antes do uso clínico.
2. Confirmar com profissional responsável se a versão transcrita e a finalidade de uso são adequadas, inclusive requisitos éticos e autorais dos instrumentos envolvidos.
3. Converter cada item validado no componente de entrada correspondente, contemplando respostas condicionais e marcação múltipla, e validar em dispositivo Android.
4. Integrar autosave/retomada da Issue #5 **somente depois** da segurança, criptografia, bloqueio de acesso e restauração do backup (#19/#26).
5. Não declarar a Issue #6 concluída antes dos critérios de aceite originais.

## Testes

`npm run typecheck`, `npm run lint`, `npm test`. O teste `tests/sociodemographic-source.test.mjs` cobre quantidade, IDs, ordem, mudanças de página, textos-chave, navegação entre módulos e bloqueio de escrita clínica.

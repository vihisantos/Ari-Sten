# Fluxo de avaliações — sequencial e livre (MVP Android)

## Objetivo
O professor utiliza o tablet durante a entrevista, sem procurar manualmente o próximo formulário. A experiência combina **avanço guiado automático** com **acesso direto a qualquer módulo e pergunta**, em uma mesma sessão de avaliação.

## Modos da mesma sessão
- **Iniciar avaliação completa**: abrir a primeira pergunta do primeiro módulo, segundo ordem inicial definida.
- **Começar por um módulo**: selecionar um módulo no índice e abrir sua primeira questão pendente (ou primeira questão, se nenhuma pendente).
- **Começar por uma pergunta**: abrir índice > módulo > pergunta e iniciar nesse ponto.
- **Continuar de onde parou**: retomar última pergunta aberta, mesmo após fechar app ou reiniciar tablet.
- Não são sessões distintas: toda resposta pertence à mesma avaliação do paciente, identificada por `assessment_id`.

## Navegação
- Barra superior: paciente, nome do módulo, progresso global e estado "Salvo neste dispositivo".
- Conteúdo: uma pergunta ou etapa clínica por vez; campos contextualizados (múltipla escolha, valor, texto, imagem, tempo/cronômetro, desenho quando previsto).
- Rodapé fixo: **Anterior**, **Próxima** e **Índice** (sempre disponíveis).
- Ação "Ir para" no índice, com lista de módulos expansíveis e questões numeradas; toque abre qualquer questão.
- Ao avançar da última pergunta de um módulo, abrir a primeira pergunta do módulo seguinte automaticamente; ao final, mostrar revisão de pendências.
- Pular uma questão não significa responder; status fica **Não respondida** ou **Pulada**, conforme ação explícita.
- Mostrar indicadores: **Não iniciada**, **Em andamento**, **Concluída**, **Não se aplica** (quando permitido) e **Pendente**.
- Permitir retroceder e corrigir respostas, preservando histórico básico de modificação.
- Quando a próxima etapa exigir demonstração/medição física, mostrar instruções do instrumento, sem presumir que seja uma pergunta verbal.

## Persistência e segurança
- Autosave após cada alteração confirmada (inclusive saídas e troca de módulo), transação SQLite atômica.
- Progresso calculado a partir de respostas persistidas; cursor atual salvo separadamente, nunca apenas no estado temporário da interface.
- Separar `assessment`, `module_progress` e `answers` por IDs estáveis (`module_id` e `question_id`), não pelo número de tela.
- Cada pergunta conserva tipo, valor, data de alteração e estado; evitar perda ao navegar rapidamente.
- Bloqueio local e backups criptografados permanecem exigências de segurança.

## Ordem inicial de módulos baseada no PDF de 23 páginas
1. Questionário sociodemográfico (p. 1–2)
2. MoCA (p. 3–4)
3. Índice de Charlson (p. 5)
4. MNA (p. 6)
5. WHOQOL-OLD (p. 7–8)
6. SPPB (p. 9–12)
7. Força de preensão palmar (p. 13)
8. Timed Up and Go (p. 14)
9. GDS (p. 15)
10. Lawton (p. 16)
11. Escala de 9 silhuetas (p. 17)
12. Katz (p. 18)

Termos de consentimento (p. 19–23) devem ter fluxo próprio e não ser tratados como perguntas da avaliação.

A ordem acima é a ordem documental **inicial**, não uma exigência clínica universal. O professor pode saltar, omitir, marcar não aplicável quando válido e reorganizar a sequência no futuro.

## Conclusão de sessão
- Revisão de módulos concluídos, parciais e não iniciados.
- `Finalizar avaliação` somente após confirmação; permitir finalizar com pendências registradas e destacadas se a regra clínica do instrumento permitir.
- Escores automáticos apenas após implementar e validar fórmulas/instruções de cada instrumento. Nunca atribuir zero automaticamente às perguntas não respondidas.

## Critérios de aceitação
1. Iniciar pela primeira questão de qualquer módulo.
2. Iniciar por qualquer questão individual.
3. Avançar de uma questão à próxima, atravessando automaticamente os limites entre módulos.
4. Voltar e editar sem apagar respostas das outras etapas.
5. Fechar e abrir app offline e retomar exatamente no ponto salvo.
6. Exibir progresso global e por módulo sem tratar perguntas puladas como concluídas.
7. Responder uma pergunta não força preencher as anteriores.
8. Salvar com rapidez, inclusive alternando entre módulos.
9. Conservar integridade dos dados em interrupção brusca do app.
10. Identificar passos que são testes físicos, instruções ou consentimento, não apenas perguntas.

## Implementação recomendada
- Motor de navegação indexado por IDs estáveis, com sequência configurável de módulos e itens.
- Tipos de item: `question`, `instruction`, `measurement`, `media`, `drawing`.
- Resolver o próximo item pela ordem do protocolo, não pela ordem de preenchimento.
- Testes automatizados para saltos, retomada, conclusão, exclusão segura e atualização de respostas.

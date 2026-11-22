# Sessões de avaliação offline — Issue #5

## Implementação técnica
- Migração SQLite v2: tabelas `assessments` e `assessment_answers`, vinculadas ao paciente e com `ON DELETE CASCADE`.
- Cada sessão registra versão do protocolo, ID local, timestamps e último cursor (`current_module_id`/`current_item_id`).
- Cada resposta identifica avaliação, módulo e item, com status (`answered`, `skipped`, `not_applicable`) e JSON serializado apenas quando respondida.
- Respostas pendentes não são armazenadas: ausência de linha representa `pending`. Respostas puladas não viram respondidas.
- `saveAssessmentAnswer` atualiza resposta e cursor na mesma transação; `clearAssessmentAnswer` restaura pendência e atualiza cursor.
- Validação usa os itens do protocolo fornecido pela aplicação, sem gerar ou inventar perguntas do PDF. `not_applicable` exige permissão explícita no instrumento.
- Há testes SQLite com dados fictícios para versão de esquema, reabertura, edição e cascata de exclusão.

## Restrições
**Banco sem criptografia. Não habilitar gravação clínica nem inserir dados reais.** Esta fase fornece API de persistência e testes; não cria formulários reais, não liga funções de escrita à UI, não implementa autenticação nem backup restaurável. Essas proteções fazem parte da Issue #19.

O último cursor deve ser validado contra a **mesma versão de protocolo** ao restaurar uma sessão; migração futura de protocolo exigirá mecanismo de compatibilidade explícito. O código não oferece conversão automática.

## Pendências para concluir a Issue #5
- Conectar a tela real de avaliações ao motor e autosave por resposta.
- Confirmar no Android físico/emulador que o cursor e as respostas retornam após encerrar e reiniciar sem internet.
- Testar interrupções bruscas e concorrência de gravação em ambiente React Native.
- Habilitar dados reais somente depois dos controles da Issue #19.

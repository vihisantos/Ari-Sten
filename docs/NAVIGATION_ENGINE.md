# Motor de navegação — Issue #4

Este módulo implementa **somente a lógica de navegação**, desacoplada da interface e do banco de dados.

## Comportamento disponível
- Módulos e itens com IDs estáveis, tipo de item e identificação.
- Ordem documental inicial com 12 módulos conforme o roteiro definido em `docs/ASSESSMENT_FLOW.md`.
- Avançar e voltar atravessando limites entre módulos.
- Saltar para qualquer módulo ou item conhecido.
- Contar respondidos, pulados, pendentes e não aplicáveis.
- Itens do tipo `instruction` não entram na contagem de perguntas.
- `skipped` não equivale a respondido nem a concluído; `not_applicable` só vale quando expressamente permitido.
- Rejeitar IDs duplicados e cursores que não existem no protocolo.

## Fora do escopo desta etapa
- **Não foram inventadas perguntas nem formulários do PDF.** Apenas nomes e ordem dos módulos foram cadastrados.
- Ainda não há índice visual expansível, botões Anterior/Próxima ligados a perguntas ou preenchimento clínico.
- O motor é puro, sem armazenamento de respostas ou cursor. A persistência em SQLite pertence à Issue #5.
- O questionário sociodemográfico com os campos exatos do PDF pertence à Issue #6.
- Não usar esta implementação com pacientes reais até proteção dos dados, consentimento e backup serem concluídos.

## Testes
`npm test` cobre navegação sequencial, saltos, limites, estados pendentes e validade do protocolo.

**Critérios restantes da Issue #4:** interface funcional de índice por módulos/questões, botões de navegação, progresso visual e validação em tablet. Esta PR entrega a base testável, mas não fecha a issue inteira.

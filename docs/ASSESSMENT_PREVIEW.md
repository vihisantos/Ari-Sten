# Prévia da interface de avaliação — Issue #23

A aba **Avaliações** apresenta uma navegação de demonstração entre os 12 módulos, usando a ordem do PDF previamente documentada. Esta fase implementa a estrutura responsiva para tablet e celular, com **Anterior**, **Próxima**, **Índice** e indicador de posição na sequência.

## Limite clínico obrigatório

Cada módulo tem somente um item técnico de tipo `instruction` identificado como prévia. **Não representa pergunta, resposta nem progresso clínico.** A interface não habilita preenchimento, autosave nem dados de pacientes; as tabelas de sessão do SQLite já existem, mas não estão conectadas à prévia.

O conteúdo literal das páginas 1–2 para o módulo sociodemográfico, assim como as demais questões e alternativas, deve ser obtido de fonte conferida na Issue #6. Nenhum texto clínico foi inferido.

## Próximas etapas

- Vincular componentes de perguntas reais apenas depois da conferência da fonte (#6).
- Integrar a persistência de sessão da Issue #5 sem expor gravação clínica antes da segurança #19.
- Realizar validação de layout e navegação em Android físico ou emulador. O CI não substitui esse teste.

## Checagem

`npm ci && npm run typecheck && npm run lint && npm test`.

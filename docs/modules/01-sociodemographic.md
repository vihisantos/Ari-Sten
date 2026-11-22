# Módulo 01 — Questionário Sociodemográfico

**Origem:** `ANEXOS_TRANSCRICAO_FIEL.md`, Google Drive → Ari Sten → AriSten_Anexos_Transcricao_Markdown (1), páginas impressas 43–44 (páginas 1–2 do PDF). Esta especificação transcreve os campos identificados no documento, sem alterar o conteúdo clínico. **Status:** especificação de interface; ainda não é tela funcional.

## Cabeçalho da avaliação
- Código — texto
- Data da entrevista — data
- Instituição — texto
- Entrevistador — texto

## Questões (ordem original)
| Nº | Seção | Pergunta | Tipo / alternativas |
|---|---|---|---|
| 1 | Dados pessoais | Nome (iniciais) | texto |
| 2 | Dados pessoais | Sexo | única: Masculino; Feminino; Outro |
| 3 | Dados pessoais | Idade | número, anos |
| 4 | Dados pessoais | Data de nascimento | data |
| 5 | Dados pessoais | Estado civil | única: Solteiro(a); Casado(a); Viúvo(a); Separado(a)/Divorciado(a); Outro (texto) |
| 6 | Dados pessoais | Religião | texto |
| 7 | Dados pessoais | Escolaridade | única: Analfabeto(a); Sabe ler e escrever; Ensino fundamental incompleto; Ensino fundamental completo; Ensino médio; Ensino superior |
| 8 | Situação familiar e social | Tem filhos? | Sim; Não. Se sim, quantos? número |
| 9 | Situação familiar e social | Recebe visitas da família? | única: Sim, com frequência; Às vezes; Raramente; Nunca |
| 10 | Situação familiar e social | Antes de vir para a instituição, morava | única: Sozinho(a); Com a família; Com amigos; Em outra instituição; Outro (texto) |
| 11 | Situação familiar e social | Tempo de institucionalização | anos + meses |
| 12 | Situação familiar e social | Motivo principal da institucionalização | única: Falta de cuidador familiar; Problemas de saúde; Questões financeiras; Vontade própria; Outro (texto) |
| 13 | Condições econômicas | Fonte principal de renda | única: Aposentadoria; Pensão; Benefício social (BPC/LOAS); Familiar; Outros |
| 14 | Condições econômicas | Valor aproximado da renda mensal | moeda BRL |
| 15 | Condições econômicas | Contribui financeiramente com a instituição? | única: Sim; Não; Parcialmente |
| 16 | Condições econômicas | Possui plano de saúde? | única: Sim; Não |
| 17 | Condições de saúde percebida | Como avalia sua saúde atualmente? | única: Muito boa; Boa; Regular; Ruim; Muito ruim |
| 18 | Condições de saúde percebida | Possui diagnóstico médico conhecido? | múltipla: Hipertensão; Diabetes; Doença cardíaca; Doença pulmonar; Alzheimer ou outro tipo de demência; Depressão; Outro(s) (texto) |
| 19 | Condições de saúde percebida | Usa medicamentos diariamente? | Sim; Não. Se sim, quantos? número |
| 20 | Condições de saúde percebida | Necessita de ajuda para atividades do dia a dia (banho, alimentação, vestir-se)? | única: Sim; Não; Às vezes |
| 21 | Hábitos e estilo de vida | Fuma atualmente? | única: Sim; Não |
| 22 | Hábitos e estilo de vida | Já fumou no passado? | única: Sim; Não |
| 23 | Hábitos e estilo de vida | Faz uso de bebida alcoólica? | única: Sim; Não |
| 24 | Hábitos e estilo de vida | Participa das atividades da instituição (oficinas, exercícios, lazer)? | única: Sempre; Às vezes; Raramente; Nunca. Se sim, qual? texto |
| 25 | Hábitos e estilo de vida | Participa das atividades fora da instituição (oficinas, exercícios, lazer)? | única: Sempre; Às vezes; Raramente; Nunca. Se sim, qual? texto |
| 26 | Hábitos e estilo de vida | Costuma sair da instituição (acompanhado)? | única: Sim; Não; Ocasionalmente |
| 27 | Hábitos e estilo de vida | Se pudesse descrever “felicidade” em uma única palavra, qual seria? | texto livre |

Após a questão 27: **Observações do entrevistador** (texto multilinha).

**Observação ética do documento:** “Este questionário destina-se exclusivamente a fins de pesquisa ou acompanhamento institucional. As informações são confidenciais e serão utilizadas apenas para fins científicos e/ou de melhoria da assistência prestada.”

## Diretrizes de interface (proposta, não transcrição)
- Mobile-first, adaptado a tablets. Cabeçalho fixo com paciente fictício, seção, progresso (“Pergunta 7 de 27”) e indicador “Salvo neste dispositivo” apenas após confirmação de gravação.
- Um item por tela, com botões **Anterior**, **Próxima**, **Índice** e **Pausar**; navegação livre entre as seis seções.
- Alternativas com grandes áreas de toque; perguntas condicionais aparecem somente quando “Sim” ou “Outro” for escolhido, **sem descartar silenciosamente** dados já inseridos.
- Campo de observação ao final. Permitir respostas pendentes e destacar perguntas não respondidas no índice.
- Ao integrar ao SQLite: guardar respostas por ID estável de avaliação + ID estável de questão, preservar `updated_at`, testar fechamento/reabertura e não exibir confirmação de salvamento antes do commit.
- Não habilitar prontuários reais antes da revisão de segurança/LGPD (Issue #19), consentimento/base legal apropriados, criptografia e teste no Android.

## Pendências de qualidade
1. Comparar esta transcrição com os fac-símiles `imagens/pagina_01.jpg` e `pagina_02.jpg` no Drive.
2. Implementar UI e persistência de respostas na aplicação; este documento **não** é implementação de UI.
3. Validar comportamento em dispositivos Android físicos, acessibilidade e retomada offline.
4. Validar fluxo de proteção de dados antes de uso real.

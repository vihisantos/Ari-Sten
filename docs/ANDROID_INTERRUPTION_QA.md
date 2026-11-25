# Homologação de interrupções e retomada — Android

Executar no tablet pessoal com o APK do perfil native-qa e **somente dados fictícios**. Não testar com prontuários reais. Anotar versão do Android, modelo, commit, versão do APK, cenário, resultado observado e evidências sem dados pessoais.

| ID | Ação | Critério de aprovação |
|---|---|---|
| INT-01 | Criar dois pacientes fictícios e iniciar uma avaliação em cada. Digitar respostas diferentes. Aguardar confirmação de salvamento. | Cada avaliação contém apenas as próprias respostas. |
| INT-02 | Digitar rapidamente, apagar e reescrever um campo; alternar entre dois campos. Aguardar salvamento. | A última edição de cada campo é recuperada, não uma versão anterior. |
| INT-03 | Salvar uma resposta, navegar para outra questão, fechar o app pela lista de recentes. Reabrir offline e autenticar. | Último cursor confirmado e respostas confirmadas reaparecem. |
| INT-04 | Após confirmação de salvamento, forçar parada em Configurações do Android, reabrir e autenticar. | Resposta confirmada e cursor persistem. |
| INT-05 | Forçar parada durante o indicador Salvando. Reabrir e autenticar. | Banco íntegro; última transação confirmada permanece. A edição ainda pendente pode não ter sido concluída. Não aceitar resposta e cursor inconsistentes. Repetir várias vezes. |
| INT-06 | Durante digitação, pressionar Home, bloquear a tela ou alternar aplicativos. Desbloquear e retomar. | Autenticação é exigida; nenhuma gravação antiga aparece em outra sessão. Última transação confirmada permanece. |
| INT-07 | Girar o tablet durante digitação e durante gravação. | Não perder resposta confirmada, não misturar pacientes. Registrar se edição pendente ou seleção da sessão desaparecer; corrigir antes da entrega. |
| INT-08 | Tentar trocar aba durante gravação ou após erro de gravação. | Navegação fica bloqueada até confirmação ou descarte explícito. |
| INT-09 | Salvar, reiniciar o tablet em modo avião e retomar. | Banco abre com a chave existente; respostas e posição confirmadas permanecem sem conexão. |
| INT-10 | Em instalação de QA descartável, simular falha de armazenamento (sem apagar dados de outros aplicativos). | Erro explícito, não exibir falso estado salvo, não recorrer a banco sem chave. Se não for possível simular com segurança, registrar não executado. |

## Evidência automatizada e limites

A suíte de interrupção usa SQLite do Node em arquivo temporário e mata um processo filho antes/depois de COMMIT, usando SQL extraído do repositório. Também simula a fila após revogação e nova autenticação. Isso demonstra comportamento de transações SQLite no runner, não prova SQLCipher nativo, React Native, Android ou resistência à perda física de energia. O teste usa synchronous=FULL; a configuração efetiva do APK deve ser medida separadamente. Não confundir confirmação visual com garantia de uma edição ainda em fila.

Resultados físicos: **pendentes**. Nenhuma entrega clínica até a aprovação dos testes nativos, backup restaurável e revisão do formulário.

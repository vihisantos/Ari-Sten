# Formato preliminar de backup — Issue #26

**Estado: contrato e testes, não é um backup funcional.** Não há exportação/importação de prontuários, criptografia ou restauração disponíveis nesta etapa. Dados reais continuam proibidos (#19).

## Decisão do professor
O aplicativo terá dois comandos manuais em Configurações: **Exportar backup** e **Restaurar backup**. O formato final será um arquivo criptografado e autenticado `.aristen-backup`, que transporta os dados CSV e anexos no mesmo pacote. **Nunca** disponibilizar os CSVs clínicos em claro no armazenamento compartilhado.

## Conteúdo integral necessário
- `patients.csv`: cadastro de pacientes
- `assessments.csv`: sessões, versão do protocolo, progresso e último cursor
- `assessment_answers.csv`: respostas, estados e datas
- `professor_profile.csv`: nome e área profissional
- `attachments/`: mídia e imagens quando essa funcionalidade existir
- `manifest.json`: versão do formato, versão do banco, contagens, data e inventário de anexos

O contrato inicial está em `src/backup/csv-contract.ts` e especifica colunas, cotas e validação estrita. O prefixo reversível em campos CSV reduz a execução acidental de fórmulas ao abrir em planilhas. **Não é criptografia e não oferece confidencialidade.** Apenas componentes criptográficos aprovados podem produzir backups para o usuário.

## Requisitos antes de habilitar botões
1. Snapshot consistente do SQLite em modo WAL, sem cópia direta isolada do arquivo do banco, e tratamento dos anexos.
2. Criptografia autenticada e derivação robusta de chave com salt aleatório e senha fornecida pelo professor; sem senhas hardcoded ou registros de chaves.
3. Pacote versionado, autenticidade verificada antes de interpretar conteúdo e limites contra pacotes maliciosos/zip bombs.
4. Restauração atômica após verificar relações entre registros, anexos, versões, contagens e espaço disponível; preservar banco atual se qualquer etapa falhar.
5. Testes de backup/restauração em segundo aparelho Android, sem internet; senha errada, corrupção, arquivo incompleto, interrupção e falha de energia.
6. Fluxo de proteção por senha/biometria, aviso de privacidade e revisão LGPD da Issue #19.
7. Orientações claras sobre guarda de senha, backup externo e perda definitiva dos dados quando senha e aparelho forem perdidos.

A UI deve mostrar **Exportar backup (em preparação)** e **Restaurar backup (em preparação)** desabilitados até todos os requisitos serem aprovados. O contrato CSV de teste **não** é conectado a dados reais, a banco de produção ou a gravação de arquivos.

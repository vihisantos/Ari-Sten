# Bloqueio preventivo de escrita clínica — etapa da Issue #19

## Estado

O aplicativo ainda **não** possui banco SQLite criptografado, autenticação local, exportação de backup protegida ou restauração validada. O uso de pacientes reais é proibido até esses mecanismos serem implantados, revisados e testados.

Além dos botões de cadastro já desabilitados na interface, `src/security/clinical-storage-gate.ts` bloqueia, por padrão e sem override de desenvolvimento, os acessos de escrita clínica dos repositórios `src/db/patients.ts` e `src/db/assessment-sessions.ts`.

Operações bloqueadas: criação, edição e exclusão de paciente; criação de sessão, atualização de cursor, salvamento e limpeza de respostas. O bloqueio é aplicado antes de qualquer operação de banco dentro dessas funções. A migração de esquema, as funções de leitura e o perfil **não clínico** do professor continuam disponíveis.

As funções de escrita são mantidas no código para futura revisão, não para uso com dados reais. Os testes sintéticos de persistência continuam operando diretamente sobre SQLite em memória, sem desbloquear o aplicativo ou testar gravação de dados de pacientes no dispositivo.

## Próximas proteções obrigatórias

1. Habilitar e configurar SQLCipher em uma build nativa compatível; testar efetivamente a criptografia em repouso no aparelho.
2. Gerar/proteger chaves com mecanismo seguro do sistema operacional e estratégia de recuperação; evitar salvar chave no código, logs ou `AsyncStorage`.
3. Bloqueio por autenticação local, timeout e proteção do app quando muda para segundo plano.
4. Exportação/restauração criptografada com senha independente do dispositivo, integridade autenticada e testes de desastre.
5. Revisão de permissões, backups automáticos do SO, capturas de tela, retenção, exclusão e política de privacidade segundo LGPD.
6. Só remover o bloqueio de escrita após revisão independente de todas as camadas e teste no dispositivo físico.

**Este guard é prevenção contra ativação acidental, não uma solução de criptografia ou segurança completa.**

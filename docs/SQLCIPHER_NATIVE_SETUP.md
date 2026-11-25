# Fundação nativa SQLCipher — Issue #19

## O que foi preparado

- `app.json`: `expo-sqlite` com `useSQLCipher: true` para **builds nativas**, sem compatibilidade com Expo Go.
- `app.json`: `android.allowBackup: false` para desabilitar o backup automático do app pelo Android (ainda deve ser verificada a configuração efetiva no manifesto nativo).
- `src/security/sqlcipher-native.ts`: verificações fail-closed de `PRAGMA cipher_version` e de conexão previamente desbloqueada; inclui `initializeKeyedConnection`, que valida uma chave hexadecimal de 256 bits fornecida pelo chamador, aplica `PRAGMA key` e verifica leitura do esquema; ainda não gera nem gerencia chaves.

## Limitações obrigatórias

**Ainda não há criptografia funcional dos dados do app.** Esta PR habilita a dependência nativa, mas o método atual `getDatabase()` continua usando o SQLite sem chave; portanto, **não autorizar cadastro ou escrita de pacientes reais**. A trava rígida de repositório foi retirada para permitir testes sintéticos, a pedido do responsável pelo projeto. Isso **não** libera o uso de pacientes reais nem prova criptografia.

**Não abrir o banco SQLite clínico automaticamente** até implementar todo o fluxo: obter segredo aleatório do armazenamento seguro do sistema, abrir o banco, verificar `cipher_version`, aplicar a chave na mesma conexão com sintaxe SQLCipher validada (nunca interpolar senha do usuário sem tratamento), confirmar acesso ao esquema e executar as migrações. Verificar como lidar com banco antigo em claro antes de qualquer atualização real; não converter silenciosamente.

Os testes atuais são de configuração e interfaces simuladas, incluindo ordem de inicialização, rejeição de chave inválida, ausência de SQLCipher e sanitização de erros. O inicializador ainda não é chamado por `getDatabase()`; o chamador deverá abrir uma conexão nova, fechar a conexão se houver falha e não executar migrações antes da verificação. Ainda **não** comprovam que um APK real grava páginas SQLite criptografadas. Para validar, criar um banco em Android físico, reiniciar, abrir com a chave correta, rejeitar chave errada, examinar os bytes do arquivo e testar migração/recuperação. Também revisar suporte nativo SQLCipher, integridade, compatibilidade de ABI e comportamento Android/iOS.

## Próximas etapas

1. Instalar e fixar versões compatíveis de `expo-secure-store` e `expo-local-authentication` no `package.json` e lockfile, usando `npx expo install` em ambiente de build.
2. Implementar chave aleatória com proteção do SO, recuperação e política para biometria alterada, reinicialização e perda de aparelho. Fazer política de migração de dados antigos não criptografados.
3. Implementar bloqueio de sessão com expiração e segundo plano; proteção de capturas e de logs quando possível.
4. Fazer backup de todos os dados em recipiente criptografado independente da chave do aparelho, com restauração atômica e teste offline em segundo dispositivo.
5. Testar em build Android nativa real e revisar LGPD, antes de liberar a escrita clínica.

**Os repositórios podem ser usados apenas com dados fictícios durante o desenvolvimento. O uso com pacientes reais exige criptografia, autenticação e restauração seguras validadas.**

Referência: https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/#sqlcipher

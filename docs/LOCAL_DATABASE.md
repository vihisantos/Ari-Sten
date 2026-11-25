# Banco local — Issue #14

Ari Sten utiliza `expo-sqlite` e mantém os registros **no armazenamento privado do aplicativo**, sem Supabase e sem chamadas de rede.

## Esquema inicial
- `patients`: `id` (identificador local aleatório), `full_name`, `birth_date`, `created_at`, `updated_at`.
- `PRAGMA user_version = 1` para migrações futuras; `journal_mode = WAL` e chaves estrangeiras ativadas.
- Consultas e gravações usam parâmetros SQLite, nunca concatenação de texto fornecido pelo usuário.
- API inicial: `getDatabase`, `migrateDatabase`, `listPatients`, `findPatient`, `createPatient`, `updatePatient` e `deletePatient`.

## Estado de segurança — **não liberado para prontuários reais**
A conexão clínica passa pela abertura SQLCipher autenticada, com chave antes das migrações, sem fallback para o banco antigo. O banco legado não é convertido nem removido. O acesso à tela clínica aguarda o banco e é revogado junto com a sessão. A validação nativa ainda está pendente; somente dados fictícios são permitidos. O projeto **não deve cadastrar pacientes reais** até implementar, testar e revisar o bloqueio local, a criptografia em repouso e a exportação/restauração de backups protegidos.

Dados locais não são equivalentes a dados eternos: desinstalar o aplicativo, limpar seu armazenamento ou perder o aparelho pode apagar os registros. Um backup restaurável é indispensável antes do uso profissional.

## Validação
- Compatibilidade Expo SDK 58 e instalação travada em `package-lock.json`.
- CI: compatibilidade Expo, TypeScript, ESLint e testes.
- A tela de Pacientes já permite consulta e busca, com estado vazio, carregamento e falha. A UI permite cadastro fictício para homologação; a liberação clínica depende da Issue #19. A execução em dispositivo Android e em modo avião continua pendente; veja `docs/ANDROID_SETUP.md`.

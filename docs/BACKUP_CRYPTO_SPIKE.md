# Spike criptográfico nativo — Issue #26

**Status: investigação experimental. Não aprovado para produção.**

## Hipótese em teste

Avaliar react-native-quick-crypto (RNQC) 1.1.11 com React Native 0.88.2, Nitro Modules 0.36.5 e react-native-quick-base64 3.0.3. A biblioteca documenta bindings nativos e suporte a Argon2id, AES-GCM e development builds Expo. O plugin Expo é incluído somente na variante native-qa, preservando a configuração de produção até a avaliação terminar.

## Implementação isolada

- src/backup/crypto-spike-core.ts: fluxo experimental injetável para derivação Argon2id e AEAD AES-256-GCM.
- src/backup/crypto-spike.ts: adaptador RNQC para Android/iOS.
- tests/crypto-spike.test.mjs: testes de contrato usando as primitivas equivalentes do Node.js, com parâmetros reduzidos para acelerar o CI.
- eas.json: perfil native-qa existente; app.config.js adiciona o plugin RNQC apenas quando ARI_NATIVE_QA=1.

O adaptador não é importado pelo App.tsx, não abre o banco clínico, não escreve arquivos e não habilita exportação/restauração.

## Parâmetros experimentais

A proposta inicial usa Argon2id v1.3, salt de 16 bytes, chave de 32 bytes, 64 MiB de memória, 3 passagens e paralelismo 4. AES-256-GCM usa nonce de 12 bytes e tag de 16 bytes. O cabeçalho canônico é autenticado como AAD. O payload de teste é limitado a 1 MiB.

Os testes de Node usam 8 MiB e uma passagem apenas para reduzir tempo; portanto, não validam custo de KDF em dispositivos móveis. Os parâmetros finais precisam ser medidos em hardware real e documentados no formato versionado antes de qualquer adoção.

## Nota de segurança do candidato

O upstream publicou o advisory GHSA-wrf3-fwx3-8jrv sobre truncamento silencioso de material secreto no primeiro byte NUL. Por isso, o teste de contrato inclui uma senha com byte NUL embutido e verifica que ela não equivale ao prefixo anterior ao NUL. A versão estável fixada é 1.1.11; ainda assim, não consideramos o advisory encerrado apenas pela versão: a mesma prova precisa passar na implementação nativa Android/iOS e a faixa afetada/correção upstream deve ser confirmada antes de qualquer adoção em produção.

## Critérios de aprovação

1. Android development build compila com RNQC + SQLCipher + SecureStore no mesmo binário.
2. iOS development build compila com os mesmos módulos.
3. Round-trip nativo, senha incorreta, senha com byte NUL, ciphertext/tag/AAD alterados, truncamento, cabeçalho inválido e interrupção falham de modo seguro.
4. Verificar consumo de memória, tempo de derivação, responsividade e limpeza de chaves em Android/iOS.
5. Confirmar vetores conhecidos Argon2id/AES-GCM e revisar o formato com segurança. O teste Node inclui o vetor oficial Argon2id v1.3 da seção 5.3 do RFC 9106: https://www.rfc-editor.org/rfc/rfc9106#section-5.3.
6. Nenhuma alteração na inicialização do banco nem migração de dados antigos nesta fase.

## Bloqueios mantidos

- Não usar pacientes ou prontuários reais.
- Não conectar o spike ao contrato CSV, banco ou interface de backup.
- Não considerar testes Node como prova de execução criptográfica nativa.
- Não aprovar a biblioteca até os testes nativos Android e iOS concluírem.

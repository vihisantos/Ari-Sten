# Spike criptográfico nativo — Issue #26

**Status: investigação experimental. Não aprovado para produção.**

## Hipótese em teste

Avaliar react-native-quick-crypto (RNQC) 1.1.11 com React Native 0.88.2, Nitro Modules 0.36.5 e react-native-quick-base64 3.0.3.

## Isolamento

- O plugin Expo é incluído somente quando `ARI_NATIVE_QA=1`.
- `react-native.config.js` exclui RNQC, Nitro Modules e quick-base64 do autolinking Android/iOS em builds normais (produção e demo). No perfil QA, a exclusão não é aplicada.
- Identidades Android e iOS de QA são separadas das identidades clínicas.
- O adaptador não é importado pelo App.tsx, não abre o banco clínico, não escreve arquivos e não habilita exportação/restauração.
- O CI verifica a exclusão do autolinking e compila Android e iOS Simulator.

## Parâmetros experimentais

Argon2id v1.3, salt de 16 bytes, chave de 32 bytes, 64 MiB, 3 passagens e paralelismo 4. AES-256-GCM usa nonce de 12 bytes e tag de 16 bytes. O cabeçalho canônico é autenticado como AAD. Payload limitado a 1 MiB.

Os testes Node usam 8 MiB e uma passagem para acelerar; não validam custo de KDF em dispositivos móveis. Parâmetros finais exigem medição em hardware real.

## Nota de segurança

O advisory upstream GHSA-wrf3-fwx3-8jrv descreve truncamento de material secreto no primeiro byte NUL. O teste de contrato inclui senha com byte NUL, mas usa Node crypto e **não comprova** o comportamento da implementação RNQC nativa. A versão 1.1.11 não encerra o advisory por si só: faixa afetada e correção upstream precisam ser confirmadas e o teste precisa ser executado no Android e iOS antes da adoção em produção.

## Critérios de aprovação

1. Android development build compila com RNQC + SQLCipher + SecureStore.
2. iOS Simulator development build compila com os mesmos módulos.
3. Round-trip nativo, senha incorreta, byte NUL, alterações em ciphertext/tag/AAD, truncamento, cabeçalho inválido e interrupção falham de modo seguro.
4. Medir memória, tempo, responsividade e limpeza de chaves em Android/iOS reais.
5. Confirmar vetores conhecidos Argon2id/AES-GCM. O teste Node inclui RFC 9106 §5.3: https://www.rfc-editor.org/rfc/rfc9106#section-5.3.
6. Nenhuma alteração na inicialização do banco nem migração de dados antigos.

## Bloqueios mantidos

- Não usar pacientes ou prontuários reais.
- Não conectar o spike ao CSV, banco ou interface de backup.
- Testes Node ou compilação não provam execução criptográfica nativa.
- Não habilitar backup nem tratar o spike como implementação de produção.

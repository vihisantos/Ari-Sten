# Spike criptográfico nativo — Issue #26

**Status: investigação experimental. Não aprovado para produção.**

## Hipótese em teste

Avaliar react-native-quick-crypto (RNQC) 1.1.11 com React Native 0.88.2, Nitro Modules 0.36.5 e react-native-quick-base64 3.0.3.
**Compatibilidade da API Argon2:** o núcleo mantém um contrato neutro baseado em `message`/`nonce`/`memory`/`passes`/`tagLength` (compatível com Node.js). O adaptador nativo converte explicitamente para o contrato RNQC: `pass`/`salt`/`memoryCost`/`timeCost`/`hashLength`. Nunca passar diretamente o objeto Node para `QuickCrypto.argon2`. O teste automatizado verifica esse mapeamento.

## Isolamento

- O plugin Expo é incluído somente quando `ARI_NATIVE_QA=1`.
- `react-native.config.js` exclui RNQC, Nitro Modules e quick-base64 do autolinking Android/iOS em builds normais (produção e demo). No perfil QA, a exclusão não é aplicada.
- Identidades Android e iOS de QA são separadas das identidades clínicas.
- O entrypoint QA (`EXPO_PUBLIC_ARI_NATIVE_QA=1`) carrega exclusivamente `CryptoProbeApp`; não monta `App.tsx`, rotas clínicas ou gate de acesso.
- A tela de probe usa somente payload e senha sintéticos. Não abre banco, SecureStore, CSV, anexos, arquivos ou prontuários e não persiste nem transmite resultados.
- O CI gera um APK Android standalone pela variante `release` (com bundle JavaScript embutido) e compila iOS Simulator com a tela QA incluída. A compilação comprova integração, não execução criptográfica em runtime.

## Parâmetros experimentais

Argon2id v1.3, salt de 16 bytes, chave de 32 bytes, 64 MiB, 3 passagens e paralelismo 4. AES-256-GCM usa nonce de 12 bytes e tag de 16 bytes. O cabeçalho canônico é autenticado como AAD. Payload limitado a 1 MiB.

Os testes Node usam 8 MiB e uma passagem para acelerar; não validam custo de KDF em dispositivos móveis. Parâmetros finais exigem medição em hardware real.

## Como executar a validação nativa

1. Instale o APK standalone `app-release.apk` do artefato `ari-sten-native-qa-android` do workflow Android Crypto Spike (não instale sobre o app clínico). Não use APK `debug` para este teste: ele pode depender do Metro em execução.
2. Para desenvolvimento local, use um development build QA com Metro ativo:
   - Android: `ARI_NATIVE_QA=1 EXPO_PUBLIC_ARI_NATIVE_QA=1 npx expo run:android`
   - iOS: `ARI_NATIVE_QA=1 EXPO_PUBLIC_ARI_NATIVE_QA=1 npx expo run:ios`
3. Abra a tela **Crypto QA Probe** e toque em **Executar testes nativos**.
3. Registre plataforma, modelo do aparelho, versão do sistema, resultado de cada teste, tempo total e eventuais travamentos/alertas de memória.
4. Repita em pelo menos um Android físico e um iPhone físico. Emulador/simulador é apenas etapa intermediária.
5. Não insira dados reais. O teste não salva nem envia os dados de prova.

A tela executa pelo RNQC nativo:
- Round-trip Argon2id + AES-256-GCM com payload sintético.
- Senha com byte NUL embutido e rejeição da senha truncada antes do NUL.
- Rejeição de tag GCM adulterada.

## Nota de segurança — GHSA-wrf3-fwx3-8jrv

O advisory descreve truncamento silencioso de material secreto no primeiro byte NUL. Inspecionei diretamente a tag upstream v1.1.11: `argon2.ts` converte `message`, `secret` e `associatedData` com `binaryLikeToArrayBuffer`; para strings UTF-8, `HybridUtils.cpp` copia os bytes usando `utf8Str.size()`; e `HybridArgon2.cpp` entrega ao Argon2 o ponteiro acompanhado do tamanho explícito do buffer. Esse caminho de bytes com comprimento explícito evita depender de terminador NUL e é evidência de código de que a implementação 1.1.11 trata esse limite corretamente. Não encontrei metadados oficiais suficientes para declarar aqui a faixa exata do advisory; portanto, não faço afirmação sobre todas as versões afetadas. A execução do probe nativo com NUL continua obrigatória em Android e iOS físicos.

## Critérios de aprovação

1. [x] Android development build compila com RNQC + SQLCipher + SecureStore (Android Crypto Spike #20).
2. [x] iOS Simulator development build compila com os mesmos módulos (Android Crypto Spike #20).
3. [ ] Execução nativa Android/iOS: round-trip, senha incorreta, byte NUL, ciphertext/tag/AAD adulterados, truncamento, cabeçalho inválido e interrupção devem falhar de modo seguro. O probe atual cobre round-trip, NUL e tag; os demais casos precisam de cobertura nativa adicional.
4. [ ] Medir memória, tempo, responsividade e limpeza de chaves em Android/iOS reais.
5. [ ] Confirmar vetores conhecidos Argon2id/AES-GCM no provider nativo. O teste Node inclui RFC 9106 §5.3, mas não substitui o vetor nativo: https://www.rfc-editor.org/rfc/rfc9106#section-5.3.
6. [x] Nenhuma alteração na inicialização do banco nem migração de dados antigos.

## Bloqueios mantidos

- Não usar pacientes ou prontuários reais.
- Não conectar o spike ao CSV, banco ou interface de backup.
- Não tratar build verde ou teste Node como prova de execução nativa.
- Não aprovar produção, habilitar backup ou retirar o status Draft antes da validação em aparelhos e revisão de segurança.

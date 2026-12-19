# Decisão técnica — criptografia do backup portátil

**Status: investigação em andamento; nenhuma implementação aprovada.**  
**Escopo:** Issue #26, etapa 2. Esta nota não habilita exportação, importação ou uso clínico.

## Requisitos inegociáveis

- Criptografia autenticada (AEAD), com falha fechada em senha errada, alteração, truncamento ou troca de metadados.
- Chave derivada da senha digitada pelo professor por KDF apropriada para senhas (preferência inicial: Argon2id), salt aleatório e parâmetros gravados no cabeçalho versionado.
- Nonce/IV gerado corretamente e nunca reutilizado com a mesma chave.
- Formato portátil, independente do SecureStore/Keychain do aparelho de origem.
- Limites de tamanho e parâmetros validados **antes** de alocar memória ou executar KDF.
- Implementação nativa suportada em Android e iOS, com builds reproduzíveis e testes no dispositivo.
- Nenhum segredo em código, logs, analytics ou armazenamento em claro.

## Estado do projeto

- Expo SDK 58 e React Native 0.88.1.
- `expo-crypto ~58.0.9` já está instalado.
- A documentação oficial do SDK 58 descreve AES-GCM, chave AES e geração nativa de bytes aleatórios em Android/iOS.
- A API documentada de `expo-crypto` não apresenta uma KDF de senha como PBKDF2 ou Argon2id. Portanto, AES-GCM sozinho não resolve o requisito de senha portátil.
- O projeto já usa `expo-sqlite` com SQLCipher. Uma nova dependência nativa de criptografia precisa ser testada junto dessa pilha; não se deve assumir compatibilidade binária nem suporte a Expo Go.

## Candidatos avaliados

| Candidato | Evidência disponível | Pendência / risco |
| --- | --- | --- |
| `expo-crypto` | AES-GCM, AAD, IV/tag e bytes aleatórios documentados para SDK 58 | Não documenta KDF de senha. Não usar hash rápido como substituto. |
| `react-native-libsodium` (serenity-kit) | Bindings nativos Android/iOS; documentação lista XChaCha20-Poly1305 | O README consultado indica que `crypto_pwhash`/Argon2id está disponível somente na variante web/Sumo; não atende sozinho à KDF nativa exigida. |
| `react-native-quick-crypto` | Implementação nativa C++/JSI; documentação do projeto lista AES-GCM e Argon2id | Requer Nitro modules e build nativo. Há risco de conflito de bibliotecas OpenSSL com SQLCipher que precisa de prova em Android/iOS antes de adoção. |

## Próximo passo técnico

1. Fazer um spike isolado com uma combinação nativa que ofereça **AEAD + Argon2id** em Android e iOS.
2. Confirmar APIs exatas, versões, parâmetros, custo/memória e suporte à arquitetura React Native/New Architecture usada pelo app.
3. Gerar development build Android e executar round-trip, senha errada, alteração de ciphertext/AAD, truncamento e vetores conhecidos.
4. Verificar carregamento simultâneo com SQLCipher e SecureStore; repetir em iOS antes de aprovar a dependência.
5. Só então congelar o cabeçalho binário/versionado e implementar o contêiner.

## Bloqueios mantidos

- Não conectar o contrato CSV a dados reais.
- Não escrever CSV ou conteúdo clínico em claro em armazenamento compartilhado, logs ou temporários não protegidos.
- Não habilitar os botões de exportar/restaurar.
- Não remover nem substituir o banco atual durante qualquer teste.
- Dados reais continuam proibidos até a conclusão da Issue #19, validação nativa e aprovação do fluxo completo.

## Referências

- Expo SDK 58 Crypto: https://docs.expo.dev/versions/v58.0.0/sdk/crypto/
- react-native-libsodium: https://github.com/serenity-kit/react-native-libsodium
- react-native-quick-crypto: https://github.com/margelo/react-native-quick-crypto
- libsodium password hashing: https://doc.libsodium.org/password_hashing/


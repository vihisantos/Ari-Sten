# Revisão de segurança: minimatch no Expo Fingerprint

**Status:** risco de ferramenta de desenvolvimento/build; sem correção de dependência local aplicada.

## Contexto

A issue [#72](https://github.com/vihisantos/Ari-Sten/issues/72) acompanha o advisory [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), que descreve amplificação de padrões glob em versões do `minimatch` anteriores à `11.0.1`.

No lockfile atual do Ari Sten, a cadeia relevante resolve:

- `@expo/fingerprint@0.22.0`
- `@expo/fingerprint -> minimatch@10.2.6`

A versão `10.2.6` está dentro do intervalo publicado pelo advisory. As três ocorrências relatadas pelo `npm audit` são ocorrências da mesma causa/advisory em caminhos de dependência, não três vulnerabilidades independentes.

## Avaliação de impacto

O mantenedor do Expo analisou o caso em [expo/expo#52735](https://github.com/expo/expo/issues/52735), encerrada em 6 de novembro de 2026 após as alterações upstream relacionadas. A avaliação publicada informa que esses casos de exaustão de recursos se aplicam ao uso local das ferramentas CLI/dev-server, não ao aplicativo distribuído; o código de build em questão não é incorporado ao bundle de produção. O mantenedor também informa que `@expo/fingerprint` mantém a linha `minimatch@^10` por causa de mudanças incompatíveis na API.

Isso significa que o alerta deve continuar visível no inventário de dependências, mas **não há evidência de que o APK do Ari Sten exponha a superfície descrita pelo advisory em tempo de execução**. A conclusão não equivale a dizer que toda a cadeia de ferramentas está livre de riscos.

## Decisão técnica

- Não executar `npm audit fix --force` nem rebaixar o Expo SDK.
- Não aplicar um override global para `minimatch@11`: o upstream documentou incompatibilidades de API com consumidores de ferramentas como ESLint (`makeRe`), e a própria dependência Expo mantém a linha 10 por esse motivo.
- Não declarar o advisory corrigido enquanto o lockfile continuar resolvendo `10.2.6`.
- Manter a issue #72 como acompanhamento até que a cadeia upstream forneça uma atualização compatível ou que a avaliação de risco seja formalmente aceita no fluxo de release.
- Antes de qualquer distribuição clínica, manter os gates independentes do Ari Sten: validação nativa de autenticação/SQLCipher, backup/restauração protegidos e homologação em dispositivo real. Este advisory não substitui esses requisitos.

## Evidências

- [GitHub Advisory GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) — versões afetadas e versão corrigida.
- [Expo issue #52735](https://github.com/expo/expo/issues/52735) — análise do mantenedor sobre impacto em ferramentas locais, ausência de exposição no app e incompatibilidades de API.
- `package-lock.json` — resolução atual de `@expo/fingerprint@0.22.0` para `minimatch@10.2.6`.

## Verificações

Esta alteração é documental e não altera dependências, lockfile, código executado no app ou configuração de build. Os checks de CI da PR devem continuar sendo executados; eles não são apresentados como uma nova auditoria de segurança nem como prova de correção do advisory.

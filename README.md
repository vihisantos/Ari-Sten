<div align="center">

<img src="./assets/branding/ari-sten-mark-original.png" alt="Logo oficial Ari Sten — estrela, pessoa em movimento e faixa turquesa" width="176" />

# Ari Sten

**Avaliação fisioterapêutica, com foco em praticidade, privacidade e funcionamento offline.**

Aplicativo para tablet e dispositivos móveis, desenvolvido para apoiar um professor no cadastro de pacientes e na realização de avaliações fisioterapêuticas em um só lugar.

**Em desenvolvimento · MVP Android**

</div>

---

## Sobre o projeto

O **Ari Sten** foi pensado para substituir formulários manuais por um fluxo digital de avaliação, com armazenamento local e sem depender de conexão com a internet durante o atendimento. O projeto é destinado inicialmente a **um único profissional**.

A experiência em desenvolvimento combina navegação sequencial e acesso direto a módulos e perguntas, com retomada da avaliação e salvamento das respostas no dispositivo.

> **Estado atual:** a interface para tablet e celular, a navegação entre módulos, as prévias de instrumentos, o cadastro demonstrativo de pacientes e a base de persistência SQLite já possuem implementação. O fluxo de avaliações e o autosave contam com testes automatizados. Entretanto, **o uso clínico real ainda não está liberado**: a validação nativa da autenticação e da criptografia, além da exportação e restauração de backups protegidos, permanece pendente. Utilize somente dados fictícios.

## Interface

A navegação atual inclui:

| Área | Estado atual |
| --- | --- |
| **Início** | Tela inicial e atalhos de navegação |
| **Pacientes** | Consulta e busca locais; cadastro demonstrativo com dados fictícios |
| **Avaliações** | Navegação por módulos e prévias de instrumentos em implementação |
| **Histórico** | Estrutura de navegação para avaliações |
| **Configurações** | Preferências visuais e área de preparação para recursos adicionais |

A interface se adapta à orientação e largura da tela: **navegação lateral em telas largas** e **cabeçalho com navegação inferior em telas mais estreitas**. O design acompanha os layouts de tablet do [Figma](https://www.figma.com/design/4kZcgGddvmlAF4rMJqZ1rh).

## Tecnologias e arquitetura

- **React Native + Expo** para a aplicação móvel.
- **TypeScript** para segurança de tipos.
- **SQLite local (expo-sqlite)** para pacientes, sessões de avaliação, respostas e perfil do profissional.
- **SQLCipher e autenticação local** como camada de proteção do armazenamento clínico, ainda aguardando validação nativa antes de qualquer uso real.
- **Testes automatizados** para persistência, retomada de avaliações, autosave, interrupção do processo e regras de acesso.
- **GitHub Actions** para instalação reproduzível, compatibilidade Expo, TypeScript, ESLint e testes.

**Não há Supabase, API de prontuários ou sincronização remota** nesta arquitetura. Os registros permanecem no armazenamento privado do aplicativo.

## Avaliações

A ficha fornecida pelo professor está organizada em 12 módulos: questionário sociodemográfico, MoCA, índice de Charlson, MNA, WHOQOL-OLD, SPPB, força de preensão palmar, Timed Up and Go, GDS, Lawton, escala de nove silhuetas e Katz. Os termos de consentimento têm fluxo separado.

Os módulos e instrumentos estão sendo implementados e validados por etapas. A navegação e a persistência da sessão já têm uma base implementada, mas **não considere todos os formulários, regras clínicas ou escores automáticos como concluídos**. Consulte [o fluxo de avaliações](./docs/ASSESSMENT_FLOW.md).

## Identidade visual

A marca utiliza **azul-petróleo, turquesa e branco**, com uma estrela e uma pessoa em movimento ao centro.

| Arquivo | Uso |
| --- | --- |
| [PNG original transparente](./assets/branding/ari-sten-mark-original.png) | **Referência visual oficial** e imagem usada na interface |
| [SVG candidato](./assets/branding/ari-sten-mark-v2-candidate.svg) | Exportação que contém o PNG incorporado; **não é vetor de curvas editáveis** |
| [SVG anterior](./assets/branding/ari-sten-mark.svg) | Interpretação simplificada antiga, preservada por compatibilidade |

O PNG está configurado como imagem de primeiro plano do **ícone adaptativo Android**. O recorte e a área segura do ícone ainda precisam ser conferidos em dispositivo real. Veja [a documentação da marca](./docs/BRANDING.md).

## Como executar

**Pré-requisitos:** Node.js 24 ou superior, npm e ambiente Android preparado (emulador ou dispositivo físico).

\`\`\`bash
git clone https://github.com/vihisantos/Ari-Sten.git
cd Ari-Sten
npm ci
npm start
\`\`\`

Para executar diretamente em um dispositivo Android conectado ou emulador:

\`\`\`bash
npm run android
\`\`\`

Para verificar qualidade localmente:

\`\`\`bash
npx expo install --check
npm run typecheck
npm run lint
npm test
\`\`\`

O projeto também possui perfis EAS para builds Android de demonstração e QA (preview e native-qa), com geração de APK configurada. A geração e a validação do APK em dispositivo físico devem ser verificadas por build.

## Próximas etapas

1. Validar autenticação e SQLCipher em build nativo Android, incluindo bloqueio, retorno do segundo plano e ciclo de vida da chave.
2. Concluir e validar os formulários e as regras de cada instrumento com o professor.
3. Implementar backup criptografado, exportação e restauração atômica; testar recuperação em outro dispositivo.
4. Validar o fluxo completo offline em tablet Android e gerar APKs de QA para homologação.
5. Avaliar posteriormente a distribuição no iOS.

### Privacidade e segurança

Informações de saúde são **dados pessoais sensíveis**. O aplicativo foi projetado para manter os registros localmente, sem sincronização remota, e já contém uma estrutura de autenticação e armazenamento SQLCipher. Isso, por si só, **não comprova a segurança do fluxo em dispositivos reais**. A validação nativa, os backups protegidos e os testes de restauração ainda são requisitos pendentes.

**Não registre dados reais de pacientes nesta versão.** Não envie prontuários, fotos clínicas, credenciais ou arquivos de backup para o GitHub.

## Documentação

- [Arquitetura e decisões técnicas](./docs/ARCHITECTURE.md)
- [Fluxo e módulos de avaliação](./docs/ASSESSMENT_FLOW.md)
- [Banco de dados local e estado de segurança](./docs/LOCAL_DATABASE.md)
- [Formato e requisitos de backup](./docs/BACKUP_FORMAT.md)
- [Identidade visual](./docs/BRANDING.md)
- [Preparação Android](./docs/ANDROID_SETUP.md)

---

<div align="center"><sub>Ari Sten · Projeto de avaliação fisioterapêutica em desenvolvimento</sub></div>

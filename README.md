<div align="center">

<img src="./assets/branding/ari-sten-mark-original.png" alt="Logo oficial Ari Sten — estrela, pessoa em movimento e faixa turquesa" width="176" />

# Ari Sten

**Avaliação fisioterapêutica, com foco em praticidade, privacidade e funcionamento offline.**

Aplicativo para tablet e dispositivos móveis, desenvolvido para apoiar um professor no cadastro de pacientes e na realização de avaliações fisioterapêuticas em um só lugar.

**Em desenvolvimento · MVP Android**

</div>

---

## Sobre o projeto

O **Ari Sten** foi pensado para substituir formulários manuais por um fluxo digital de avaliação, sem exigir conexão com a internet durante o atendimento. O projeto é destinado inicialmente a **um único profissional**, que terá acesso exclusivo aos registros dos pacientes.

A experiência planejada permite iniciar uma avaliação completa, ir diretamente a um módulo ou pergunta, voltar para corrigir respostas e retomar de onde parou. O questionário será implementado com base no documento de avaliação fornecido pelo professor.

> **Estado atual:** a interface de navegação e a identidade visual já têm uma implementação inicial. **O cadastro real de pacientes, as respostas clínicas, a persistência local, a criptografia e os backups ainda não estão implementados.** Não use esta versão para registrar dados reais de pacientes.

## Interface

A navegação atual inclui:

| Área | O que oferece nesta fase |
| --- | --- |
| **Início** | Visão inicial e atalhos de navegação |
| **Pacientes** | Tela preparatória para o cadastro e busca |
| **Avaliações** | Apresentação do futuro fluxo clínico |
| **Histórico** | Tela preparada para avaliações concluídas |
| **Configurações** | Alternância entre tema claro e escuro |

A interface se adapta à orientação e largura da tela: **navegação lateral em telas largas** e **cabeçalho com navegação inferior em telas mais estreitas**. O design acompanha os layouts de tablet do [Figma](https://www.figma.com/design/4kZcgGddvmlAF4rMJqZ1rh).

## Tecnologias

- **React Native + Expo** para a aplicação móvel.
- **TypeScript** para segurança de tipos.
- **SQLite local** planejado para cadastros, avaliações e respostas.
- **Arquivos JSON versionados** planejados para exportação e importação de dados.
- **GitHub Actions** para instalação reproduzível, compatibilidade Expo, TypeScript, lint e testes.

**Não há Supabase, API de prontuários ou sincronização remota** no escopo desta arquitetura.

## Avaliações planejadas

A ficha fornecida pelo professor está organizada inicialmente em 12 módulos: questionário sociodemográfico, MoCA, índice de Charlson, MNA, WHOQOL-OLD, SPPB, força de preensão palmar, Timed Up and Go, GDS, Lawton, escala de nove silhuetas e Katz. Os termos de consentimento terão fluxo separado.

A navegação e os cálculos dos instrumentos serão implementados e validados por etapas; **nenhum escore clínico automático está habilitado nesta versão**. Consulte [o fluxo de avaliações](./docs/ASSESSMENT_FLOW.md).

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

```bash
git clone https://github.com/vihisantos/Ari-Sten.git
cd Ari-Sten
npm ci
npm run android
```

Para abrir o servidor Expo sem executar diretamente em um dispositivo:

```bash
npm start
```

Para verificar qualidade localmente:

```bash
npx expo install --check
npm run typecheck
npm run lint
npm test
```

> Repositório privado: o clone exige uma conta GitHub com acesso. O build e a distribuição do APK instalável ainda serão configurados.

## Próximas etapas

1. Validar visualmente a interface e a marca em tablet Android nas duas orientações.
2. Implementar banco SQLite local, migrações e separação da camada de persistência.
3. Implementar cadastro de pacientes e os formulários fiéis ao PDF, com autosave e retomada.
4. Incluir mídia clínica, controle de acesso local, backup protegido, exportação e restauração.
5. Validar o uso offline e gerar um APK para instalação; avaliar posteriormente a distribuição no iOS.

### Privacidade e segurança

Informações de saúde são **dados pessoais sensíveis**. O projeto prevê dados armazenados localmente, acesso restrito e backups protegidos, mas essas garantias dependem da implementação e dos testes das próximas etapas. **Não envie dados reais de pacientes, fotos clínicas ou backups para o GitHub.**

## Documentação

- [Arquitetura e decisões técnicas](./docs/ARCHITECTURE.md)
- [Fluxo e módulos de avaliação](./docs/ASSESSMENT_FLOW.md)
- [Identidade visual](./docs/BRANDING.md)
- [Preparação Android](./docs/ANDROID_SETUP.md)

---

<div align="center"><sub>Ari Sten · Projeto de avaliação fisioterapêutica em desenvolvimento</sub></div>

# Ari Sten — arquitetura inicial

## Objetivo
Aplicativo móvel de avaliação fisioterapêutica para uso exclusivo do professor, com funcionamento offline no Android e iOS.

## Decisões confirmadas
- Repositório privado e aplicativo **Ari Sten**.
- Um único usuário: professor; dados dos pacientes acessíveis somente a ele.
- Sem Supabase ou backend remoto.
- Cadastro e avaliação baseados no PDF original do professor.
- Registros de imagens e outras mídias relacionadas às avaliações.
- Backups locais e exportação manual, com capacidade de restauração.
- Código modular para personalização futura, sem reutilizar dados reais de pacientes.

## Arquitetura proposta para o MVP
- React Native + Expo + TypeScript.
- SQLite local como armazenamento principal dos registros; JSON versionado para exportação/importação. SQLite é mais seguro que manter todos os prontuários em um único JSON editável.
- Mídias em armazenamento privado do app, com metadados no SQLite.
- Camada de persistência separada das telas.
- Bloqueio local por biometria ou PIN, quando suportado.
- Backups completos criptografados e teste de restauração.
- Sem telemetria de dados clínicos ou sincronização remota.

## Módulos
1. Pacientes: cadastro, pesquisa e histórico.
2. Avaliações: ficha conforme PDF, edição e revisão.
3. Mídias: imagens e anexos.
4. Backup: exportação, importação e recuperação.
5. Segurança: bloqueio, dados locais protegidos.

## Sequência de implementação
1. Bootstrap do projeto Expo/TypeScript e navegação.
2. Modelo de dados e migrações SQLite.
3. Mapeamento preciso dos campos do PDF.
4. Telas de pacientes, avaliações e histórico.
5. Mídias, backup criptografado, restauração.
6. Testes offline e empacotamento Android; estratégia de distribuição iOS.

## Pontos a validar
- PDF original e seus campos antes de implementar o formulário clínico.
- Regras de retenção/exclusão dos dados clínicos com o professor.
- Processo de distribuição iOS (assinatura/provisionamento Apple).

## Cuidados
Dados de saúde são sensíveis. O modo offline reduz exposição, mas não elimina riscos de perda, roubo ou acesso indevido. Nunca enviar prontuários reais, imagens de pacientes ou arquivos de backup ao repositório.

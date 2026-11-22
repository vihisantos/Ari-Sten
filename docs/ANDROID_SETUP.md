# Android — validação do MVP offline (Issue #14)

## Estado implementado
- Aplicativo Expo/React Native com navegação responsiva para tablet e logo oficial.
- SQLite local (`expo-sqlite`) com migração versionada e funções de cadastro, busca, alteração e exclusão no repositório de dados.
- A tela **Pacientes** permite consultar/buscar registros locais, mas o botão de cadastrar permanece **desabilitado de propósito**. O banco **não está criptografado**; sem bloqueio local e backup restaurável, ainda não pode receber dados reais.
- O CI verifica instalação, dependências Expo, TypeScript, ESLint e testes SQLite, incluindo persistência após fechar/reabrir o banco.
- **Não há evidência ainda de teste de execução em tablet Android real nem de funcionamento em modo avião no dispositivo.** Isso deve ser feito antes de encerrar a Issue #14.

## Executar em Android
Pré-requisitos: Node.js 24, npm, Android Studio/emulador ou tablet com ambiente de desenvolvimento configurado.

```bash
npm ci
npx expo install --check
npm run typecheck
npm run lint
npm test
npm run android
```

## Roteiro de validação manual (somente dados fictícios)
Registrar no relatório o modelo e versão Android, orientação, modo de execução, data, resultado e capturas **sem dados pessoais**.

1. Abrir o app no tablet e emular largura pequena/grande, alternando retrato/paisagem. Confirmar navegação e logo sem cortes.
2. Abrir **Pacientes** com banco vazio: verificar mensagem de estado vazio e ausência de travamento.
3. Confirmar que o botão **Cadastrar paciente (em breve)** permanece desabilitado e que o aviso de dados reais está legível.
4. Usar a busca vazia e uma busca fictícia inexistente. Confirmar retorno correto e ausência de erros.
5. Ativar **modo avião**, encerrar o aplicativo e abrir novamente. Verificar que a tela de Pacientes carrega sem rede.
6. Verificar no monitor de rede que o aplicativo não envia dados de paciente. **Sem rede não prova, por si só, ausência de transmissão quando conectado.**
7. Reiniciar dispositivo e abrir novamente; conferir ausência de falhas de migração e carregamento.
8. Quando existir um fluxo de **inserção fictícia aprovado para testes**, cadastrar um registro de teste, fechar/reabrir o app, editar e excluir. A UI atual não permite essas operações: os testes automatizados exercitam as consultas SQL, mas não substituem esse ensaio no Android.
9. Validar o APK instalável **se e quando o build de distribuição estiver configurado**; a presente fase não produz APK.

## Restrições e conclusão
- **Não cadastrar pacientes reais**, não incluir fotos/prontuários no GitHub e não compartilhar cópias do banco.
- Não marcar como validado o que ainda não foi efetivamente executado num aparelho.
- A segurança e a liberação de cadastros reais dependem da Issue #19: criptografia, autenticação/bloqueio, backup/restauração, privacidade e revisão de adequação à LGPD.
- Limpar dados ou desinstalar o aplicativo pode apagar o banco; armazenamento local **não substitui backup**.
- Preencher evidências e resultados da checklist na Issue #14 antes de encerrá-la.

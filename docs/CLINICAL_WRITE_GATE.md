# Desenvolvimento com dados fictícios — Issue #19

A pedido do responsável pelo projeto, o bloqueio rígido da camada de repositório foi retirado para facilitar os testes locais com **dados inteiramente fictícios**. O antigo `clinical-storage-gate.ts` foi removido; criação, edição e exclusão de dados nos repositórios SQLite podem ser exercitadas em ambiente de desenvolvimento.

**Isso não torna o aplicativo seguro para dados reais.** O SQLite padrão continua sem chave no método `getDatabase()`. A interface clínica continua claramente sinalizada como protótipo e o uso de qualquer informação identificável de pacientes é proibido até a verificação de segurança e privacidade.

Os formulários atuais permanecem em modo de revisão, sem entrada de dados clínicos reais. As etapas obrigatórias antes de entrega ao professor são: SQLCipher de fato inicializado com chave no mesmo handle, chave protegida pelo Android/iOS, autenticação/bloqueio do app, backup criptografado com restauração em outro aparelho, testes de segurança e adequação à LGPD.

O suporte nativo em `app.json` não substitui o fluxo de chave nem garante criptografia em repouso.

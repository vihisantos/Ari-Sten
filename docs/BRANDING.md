# Identidade visual — Ari Sten

## Direção aprovada (22/11/2026)
- Símbolo: estrela de cinco pontas, pessoa em movimento ao centro e faixa dinâmica.
- Paleta: azul-petróleo, turquesa e branco.
- Tom: acolhedor, profissional, limpo e legível em tablets Android.

## Cores
- `#003A4A`: azul-petróleo principal.
- `#002F3D`: fundo profundo.
- `#20DCCE`: turquesa de destaque.
- `#FFFFFF`: branco.
- Tokens de interface e variantes claro/escuro: `src/theme/colors.ts`.

## Arquivos
- `assets/branding/ari-sten-mark.svg`: **versão vetorial simplificada** do conceito aprovado, adequada para guiar telas e implementação.
- A imagem gerada e aprovada originalmente é um PNG; a versão vetorial aqui é uma interpretação e não uma cópia pixel a pixel.
- Na PR de bootstrap Android, converter e incluir o **PNG original aprovado** nos tamanhos exigidos pelo Expo/Android (`icon`, `adaptiveIcon.foregroundImage`), preservando proporções e área segura. Não publicar assets como ícones de produção até verificar a fidelidade visual.

## Aplicação
- Navegação, botões principais, indicadores de progresso e cabeçalhos utilizam tokens centralizados.
- Campos de formulário priorizam contraste e legibilidade (não usar turquesa clara com texto branco).
- Estados clínicos importantes devem incluir texto/ícone, nunca apenas cor.
- Tamanho mínimo de toque recomendado: 48 dp.

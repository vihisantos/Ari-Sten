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
- `assets/branding/ari-sten-mark-original.png`: **marca oficial em PNG com transparência**, exportada da imagem colocada pelo usuário no Figma, 500 × 500 px. Fonte visual principal no aplicativo.
- `assets/branding/ari-sten-mark-v2-candidate.svg`: arquivo SVG exportado do Figma com um **PNG incorporado**; preserva a transparência, mas **não contém os contornos vetoriais editáveis da marca**.
- `assets/branding/ari-sten-mark.svg`: versão simplificada anterior; preservada por compatibilidade, **não é a marca final**.
- `assets/branding/ORIGINAL_REFERENCE.md`: registro da referência original e da vetorização ainda pendente.

## Aplicação
- A interface usa o PNG oficial no cabeçalho da navegação.
- `app.json` aponta `android.adaptiveIcon.foregroundImage` ao PNG oficial e usa fundo `#003A4A`.
- O enquadramento, o recorte e a área segura do ícone adaptativo **precisam de validação visual em Android real** antes de distribuição.
- Navegação, botões principais, indicadores de progresso e cabeçalhos usam tokens centralizados.
- Campos de formulário priorizam contraste e legibilidade (não usar turquesa clara com texto branco).
- Estados clínicos importantes devem incluir texto/ícone, nunca apenas cor.
- Tamanho mínimo de toque recomendado: 48 dp.

## Pendente
Uma eventual versão SVG **realmente vetorial**, com caminhos editáveis, precisa ser traçada fielmente ao PNG aprovado e submetida a comparação visual antes de substituir os arquivos existentes.

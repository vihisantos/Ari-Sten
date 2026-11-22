# Identidade visual — referência original e vetorização

## Referência aprovada
A imagem enviada pelo usuário em 22/11/2026 é a referência visual da marca Ari Sten: estrela dinâmica em branco e turquesa, figura humana central, faixa de movimento e fundo azul-petróleo.

A versão PNG com fundo removido foi inserida pelo usuário no arquivo do Figma do projeto e aplicada aos seis layouts de tablet (retrato e paisagem):
https://www.figma.com/design/4kZcgGddvmlAF4rMJqZ1rh

## Arquivos do repositório
- `ari-sten-mark.svg`: interpretação vetorial **antiga**, não fiel à imagem original. Preservada para não quebrar referências existentes.
- `ari-sten-mark-v2-candidate.svg`: **estudo vetorial**, redesenhado a partir da referência visual; não é uma conversão pixel a pixel e precisa de revisão visual antes de substituir a marca oficial.

## Pendente antes de produção
1. Exportar o PNG transparente original do Figma para `assets/branding/ari-sten-mark-original.png` (a integração atingiu o limite de chamadas durante a transferência).
2. Validar fidelidade de contornos, interseções, cores e curvas do SVG candidato usando o PNG como referência.
3. Somente após aprovação, atualizar ícone Android e adaptive icon do Expo, sem esticar a imagem nem cortar a faixa.
4. Verificar aparência nos temas claro e escuro e nos formatos vertical/horizontal do tablet.

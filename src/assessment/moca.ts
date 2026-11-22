/**
 * Read-only MoCA reference, transcribed exclusively from Ari Sten's source
 * ANEXOS_TRANSCRICAO_FIEL.md (printed pages 45–46, PDF pages 3–4).
 * Clinical validation and permissions remain pending; never score patients here.
 */
export interface MocaSection {
  id: string;
  title: string;
  printedPage: 45 | 46;
  lines: readonly string[];
  originalFigure?: boolean;
}
export const mocaSections: readonly MocaSection[] = [
  { id: 'moca-visuoespacial', title: 'VISUOESPACIAL / EXECUTIVA', printedPage: 45, originalFigure: true, lines: [
    'Traçado alternado: começar em 1 (Início) e alternar os números 1 → 2 → 3 → 4 → 5 com as letras A → B → C → D → E (Fim), conforme os círculos e posições da figura original.',
    'Copiar o cubo: copiar o desenho do cubo apresentado.',
    'Desenhar um RELÓGIO (onze horas e dez minutos) (3 pontos): Contorno; Números; Ponteiros.',
  ] },
  { id: 'moca-nomeacao', title: 'NOMEAÇÃO', printedPage: 45, originalFigure: true, lines: [
    'Identificar as três figuras, da esquerda para a direita, com uma marca de pontuação para cada resposta:',
    'Leão; Rinoceronte; Camelo.',
  ] },
  { id: 'moca-memoria', title: 'MEMÓRIA', printedPage: 46, lines: [
    'Ler a lista de palavras; o sujeito deverá repeti-la. Fazer duas tentativas. Evocar após cinco minutos.',
    'Rosto; Veludo; Igreja; Margarida; Vermelho.',
    '1ª tentativa; 2ª tentativa.',
  ] },
  { id: 'moca-atencao', title: 'ATENÇÃO', printedPage: 46, lines: [
    'Ler a sequência de números (um número por segundo): ordem direta 21854; ordem indireta 742.',
    'Ler a série de letras. O sujeito deverá bater com a mão (na mesa) cada vez que ouvir a letra “A”. Não atribuir pontos se > 2 erros.',
    'F B A C M N A A J K L B A F A K D E A A A J A M O F A A B',
    'Subtração de 7 começando pelo 100: 93; 86; 79; 72; 65.',
  ] },
  { id: 'moca-linguagem', title: 'LINGUAGEM', printedPage: 46, lines: [
    'Eu somente sei que é o João que será ajudado hoje.',
    'O gato sempre se esconde embaixo do sofá quando o cachorro está na sala.',
    'Fluência verbal: dizer o maior número possível de palavras que comecem pela letra F (um minuto).',
  ] },
  { id: 'moca-abstracao', title: 'ABSTRAÇÃO', printedPage: 46, lines: [
    'Semelhança, p. ex., entre banana e laranja = fruta.',
    'trem – bicicleta; relógio – régua.',
  ] },
  { id: 'moca-evocacao', title: 'EVOCAÇÃO TARDIA', printedPage: 46, lines: [
    'Recordar as palavras SEM PISTAS.',
    'Rosto; Veludo; Igreja; Margarida; Vermelho.',
    'Opcional: pista de categoria; pista de múltipla escolha.',
    'Pontuação apenas para evocação SEM PISTAS.',
  ] },
  { id: 'moca-orientacao', title: 'ORIENTAÇÃO', printedPage: 46, lines: [
    'Dia do mês; Mês; Ano; Dia da semana; Lugar; Cidade.',
    'TOTAL: _____ /30. Adicionar 1 ponto se ≤ 12 anos de escolaridade.',
  ] },
] as const;

export const mocaSource = {
  title: 'Montreal Cognitive Assessment (MoCA) — Versão experimental brasileira',
  documentId: '12iDvoXEThu-WB4BcAYe-GUJOiWhet9Jv',
  originalFigureFileId: '1UTubsRR5lgsRKEU9umHBxqm3612_tUTv',
  printedPages: '45–46',
  pdfPages: '3–4',
  verifiedAgainstFacsimile: false,
  clinicalScoringEnabled: false,
} as const;

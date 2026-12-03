export const SEMINAR_SLIDES = [
    {
        page: 1,
        image: 'assets/slides/slide-01.png',
        title: 'Árvores de Decisão em Jogos Competitivos',
        note: 'Árvores de decisão e teoria dos grafos modelam as possibilidades e escolhas em jogos competitivos.'
    },
    {
        page: 2,
        image: 'assets/slides/slide-02.png',
        title: 'Busca Tradicional vs. Jogos Competitivos',
        note: 'Na busca tradicional, apenas um agente decide o caminho. Em jogos competitivos, há um oponente ativo buscando a melhor resposta.'
    },
    {
        page: 3,
        image: 'assets/slides/slide-03.png',
        title: 'Teoria dos Jogos: Soma Zero',
        note: 'Em jogos de soma zero, o ganho de um jogador (+1) equivale exatamente à perda do outro (-1), com empate valendo 0.'
    },
    {
        page: 4,
        image: 'assets/slides/slide-04.png',
        title: 'Definição Formal: T = (V, E)',
        note: 'Formalmente, a árvore tem vértices para os estados do tabuleiro, arestas para jogadas legais e utilidade nas folhas.'
    },
    {
        page: 5,
        image: 'assets/slides/slide-05.png',
        title: 'Otimização Estrutural: Árvore vs. DAG',
        note: 'Quando dois caminhos levam ao mesmo estado, uma árvore duplica o nó. Um DAG compartilha essas transposições sem formar ciclos.'
    },
    {
        page: 6,
        image: 'assets/slides/slide-06.png',
        title: 'Modelagem Concreta: Jogo da Velha',
        note: 'No Jogo da Velha, há até 9 opções iniciais (b = 9) e profundidade máxima de 9 turnos (m = 9), permitindo visualizar a árvore completa.'
    },
    {
        page: 7,
        image: 'assets/slides/slide-07.png',
        title: 'Régua Única de Pontuação: MAX vs. MIN',
        note: 'A pontuação segue uma régua única: MAX busca maximizar o valor para +1, enquanto MIN busca minimizar para -1.'
    },
    {
        page: 8,
        image: 'assets/slides/slide-08.png',
        title: 'Minimax: DFS com Backtracking',
        note: 'O Minimax percorre a árvore em profundidade até as folhas e propaga de volta os valores alternando entre MAX e MIN.'
    },
    {
        page: 9,
        image: 'assets/slides/slide-09.png',
        title: 'Poda Alfa-Beta',
        note: 'A poda Alfa-Beta corta ramos que não alteram a decisão atual, reduzindo o melhor caso de b^m para b^(m/2).'
    },
    {
        page: 10,
        image: 'assets/slides/slide-10.png',
        title: 'O Limite Físico: O Caso do Xadrez',
        note: 'No Xadrez, o número de Shannon chega a cerca de 10^120 estados possíveis, exigindo podas e heurísticas na prática.'
    }
];


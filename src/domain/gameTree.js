import { checkWinner } from './ticTacToe.js';

function evaluateMinimax(node) {
    if (node.isTerminal) return node.value;

    const isMax = node.turn === 'X';
    let bestVal = isMax ? -Infinity : Infinity;
    let chosenChild = null;

    for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        const val = evaluateMinimax(child);
        if ((isMax && val > bestVal) || (!isMax && val < bestVal)) {
            bestVal = val;
            chosenChild = child;
        }
    }

    node.value = bestVal;
    node.bestChild = chosenChild;
    return bestVal;
}

export function buildGameTree(initialBoard) {
    let nextId = 0;
    const nodes = [];
    const edges = [];

    const xCount = initialBoard.filter((c) => c === 'X').length;
    const oCount = initialBoard.filter((c) => c === 'O').length;
    const initialTurn = xCount === oCount ? 'X' : 'O';

    function expand(board, turn, depth, parent) {
        const winner = checkWinner(board);
        const isFull = board.every((c) => c !== null);
        const isTerminal = winner !== null || isFull;

        const node = {
            id: nextId++,
            board: board.slice(),
            turn,
            depth,
            parent,
            children: [],
            isTerminal,
            winner,
            value: 0,
            bestChild: null,
            x: 0,
            y: 0
        };

        nodes.push(node);

        if (parent) {
            edges.push({
                id: `${parent.id}-${node.id}`,
                source: parent,
                target: node
            });
        }

        if (isTerminal) {
            node.value = winner === 'X' ? 1 : (winner === 'O' ? -1 : 0);
            return node;
        }

        const nextTurn = turn === 'X' ? 'O' : 'X';
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                const nextBoard = board.slice();
                nextBoard[i] = turn;
                node.children.push(expand(nextBoard, nextTurn, depth + 1, node));
            }
        }

        return node;
    }

    const root = expand(initialBoard, initialTurn, 0, null);
    evaluateMinimax(root);

    return { root, nodes, edges };
}

export function getPrincipalVariation(startNode) {
    const nodeIds = new Set();
    const edgeIds = new Set();

    let curr = startNode;
    while (curr) {
        nodeIds.add(curr.id);
        if (curr.bestChild) {
            edgeIds.add(`${curr.id}-${curr.bestChild.id}`);
        }
        curr = curr.bestChild;
    }

    return { nodeIds, edgeIds };
}


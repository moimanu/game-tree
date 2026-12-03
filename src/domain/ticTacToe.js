const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

export function checkWinner(board) {
    for (let i = 0; i < WIN_LINES.length; i++) {
        const [a, b, c] = WIN_LINES[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

export function generateValidInitialBoard(targetEmpty) {
    const filledTarget = 9 - targetEmpty;

    while (true) {
        const board = Array(9).fill(null);
        const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8];

        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        let valid = true;
        for (let step = 0; step < filledTarget; step++) {
            board[indices[step]] = step % 2 === 0 ? 'X' : 'O';
            if (checkWinner(board)) {
                valid = false;
                break;
            }
        }

        if (valid) return board;
    }
}


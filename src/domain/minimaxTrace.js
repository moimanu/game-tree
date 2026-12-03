export const PSEUDOCODE_LINES = [
    'minimax(no):',
    '  se no.ehTerminal:',
    '    retorna no.valor',
    '  se no.turno == MAX:',
    '    melhor = -∞',
    '    para cada filho de no:',
    '      melhor = max(melhor, minimax(filho))',
    '    retorna melhor',
    '  senão:',
    '    melhor = +∞',
    '    para cada filho de no:',
    '      melhor = min(melhor, minimax(filho))',
    '    retorna melhor'
];

export function formatMinimaxValue(value) {
    if (value === Infinity) return '+∞';
    if (value === -Infinity) return '-∞';
    return value > 0 ? `+${value}` : `${value}`;
}

export function recordMinimaxSteps(root) {
    const steps = [];
    const stack = [];
    const settled = {};

    function pushStep(line, node, note) {
        steps.push({
            line,
            nodeId: node.id,
            note,
            stack: stack.slice(),
            settled: { ...settled }
        });
    }

    function trace(node) {
        stack.push(node.id);
        pushStep(1, node, `Entra em minimax(#${node.id})`);
        pushStep(2, node, `Verifica se #${node.id} é terminal`);

        if (node.isTerminal) {
            settled[node.id] = node.value;
            pushStep(3, node, `Nó terminal #${node.id}: retorna ${formatMinimaxValue(node.value)}`);
            stack.pop();
            return node.value;
        }

        const isMax = node.turn === 'X';
        pushStep(4, node, `Turno em #${node.id}: ${isMax ? 'MAX (X)' : 'MIN (O)'}`);

        let best = isMax ? -Infinity : Infinity;
        if (!isMax) {
            pushStep(9, node, `#${node.id}: entra no ramo MIN`);
        }
        pushStep(isMax ? 5 : 10, node, `#${node.id}: melhor = ${formatMinimaxValue(best)}`);

        const callLine = isMax ? 6 : 11;
        const updateLine = isMax ? 7 : 12;
        const fnName = isMax ? 'max' : 'min';

        for (let i = 0; i < node.children.length; i++) {
            const child = node.children[i];
            pushStep(callLine, node, `#${node.id}: chama minimax(#${child.id})`);
            const val = trace(child);
            const prev = best;
            if ((isMax && val > best) || (!isMax && val < best)) {
                best = val;
            }
            pushStep(
                updateLine,
                node,
                `#${node.id}: ${fnName}(${formatMinimaxValue(prev)}, ${formatMinimaxValue(val)}) = ${formatMinimaxValue(best)}`
            );
        }

        settled[node.id] = best;
        pushStep(isMax ? 8 : 13, node, `#${node.id} retorna ${formatMinimaxValue(best)}`);
        stack.pop();
        return best;
    }

    trace(root);
    return steps;
}


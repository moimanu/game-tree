(function () {
    /* ========================================================================
       CONSTANTES E ESTADO GLOBAL
       ======================================================================== */
    const WIN_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    // Dimensões dos mini-tabuleiros
    const NODE_W = 46;
    const NODE_H = 60;
    const BOARD_SIZE = 34;
    const H_GAP = 14;
    const V_GAP = 115;

    let emptyCount = 4;
    let rootNode = null;
    let allNodes = [];
    let allEdges = [];
    let selectedNodeId = null;

    // Estado do Modo Depuração
    let debugMode = false;
    let debugSteps = [];
    let debugStepIndex = 0;
    let debugTimer = null;

    const PSEUDOCODE_LINES = [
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

    // Estado de Pan & Zoom
    let transform = { x: 0, y: 0, k: 1 };
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let hasMovedDuringDrag = false;

    // Referências DOM
    const svg = document.getElementById('canvas');
    const viewport = document.getElementById('viewport');
    const edgesLayer = document.getElementById('edgesLayer');
    const nodesLayer = document.getElementById('nodesLayer');
    const emptyCountSelect = document.getElementById('emptyCountSelect');
    const btnNewState = document.getElementById('btnNewState');
    const btnResetView = document.getElementById('btnResetView');
    const btnFullscreen = document.getElementById('btnFullscreen');
    const iconMaximize = document.getElementById('iconMaximize');
    const iconMinimize = document.getElementById('iconMinimize');
    const btnDebug = document.getElementById('btnDebug');
    const pseudocodeEl = document.getElementById('pseudocode');
    const dbgStepCounter = document.getElementById('dbgStepCounter');
    const dbgStatus = document.getElementById('dbgStatus');
    const btnDbgReset = document.getElementById('btnDbgReset');
    const btnDbgPrev = document.getElementById('btnDbgPrev');
    const btnDbgPlay = document.getElementById('btnDbgPlay');
    const btnDbgStep = document.getElementById('btnDbgStep');
    const dbgSpeedSelect = document.getElementById('dbgSpeedSelect');
    const iconPlay = document.getElementById('iconPlay');
    const iconPause = document.getElementById('iconPause');

    /* ========================================================================
       1. LÓGICA DO JOGO E GERAÇÃO DE ESTADOS INICIAIS VÁLIDOS
       ======================================================================== */
    function checkWinner(board) {
        for (let i = 0; i < WIN_LINES.length; i++) {
            const [a, b, c] = WIN_LINES[i];
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        return null;
    }

    // Gera um estado intermediário válido sem vencedor imediato e com ramos interessantes
    function generateValidInitialBoard(targetEmpty) {
        const filledTarget = 9 - targetEmpty;
        while (true) {
            const board = Array(9).fill(null);
            const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
            // Embaralha posições
            for (let i = indices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[j]] = [indices[j], indices[i]];
            }

            let valid = true;
            for (let step = 0; step < filledTarget; step++) {
                const turn = step % 2 === 0 ? 'X' : 'O';
                board[indices[step]] = turn;
                if (checkWinner(board)) {
                    valid = false;
                    break;
                }
            }

            if (valid) {
                return board;
            }
        }
    }

    /* ========================================================================
       2. CONSTRUÇÃO DA GAME TREE COMPLETA E EXECUÇÃO MINIMAX
       ======================================================================== */
    function buildGameTree(initialBoard) {
        let nextId = 0;
        allNodes = [];
        allEdges = [];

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
                turn: turn, // 'X' = MAX, 'O' = MIN
                depth: depth,
                parent: parent,
                children: [],
                isTerminal: isTerminal,
                winner: winner,
                value: 0,
                bestChild: null,
                x: 0,
                y: 0
            };

            allNodes.push(node);

            if (parent) {
                allEdges.push({
                    id: `${parent.id}-${node.id}`,
                    source: parent,
                    target: node
                });
            }

            if (isTerminal) {
                if (winner === 'X') node.value = 1;
                else if (winner === 'O') node.value = -1;
                else node.value = 0;
                return node;
            }

            const nextTurn = turn === 'X' ? 'O' : 'X';
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    const nextBoard = board.slice();
                    nextBoard[i] = turn;
                    const childNode = expand(nextBoard, nextTurn, depth + 1, node);
                    node.children.push(childNode);
                }
            }

            return node;
        }

        rootNode = expand(initialBoard, initialTurn, 0, null);
        evaluateMinimax(rootNode);
    }

    // Avaliação Minimax pura para garantir valores exatos e Principal Variation em todos os nós
    function evaluateMinimax(node) {
        if (node.isTerminal) {
            return node.value;
        }

        const isMax = node.turn === 'X';
        let bestVal = isMax ? -Infinity : Infinity;
        let chosenChild = null;

        for (let i = 0; i < node.children.length; i++) {
            const child = node.children[i];
            const val = evaluateMinimax(child);
            if (isMax) {
                if (val > bestVal) {
                    bestVal = val;
                    chosenChild = child;
                }
            } else {
                if (val < bestVal) {
                    bestVal = val;
                    chosenChild = child;
                }
            }
        }

        node.value = bestVal;
        node.bestChild = chosenChild;
        return bestVal;
    }

    /* ========================================================================
       3. LAYOUT HIERÁRQUICO LIMPO (POSICIONAMENTO SEM SOBREPOSIÇÃO)
       ======================================================================== */
    function computeTreeLayout(root) {
        let leafCursor = 0;

        function assignX(node) {
            node.y = node.depth * V_GAP;
            if (node.children.length === 0) {
                node.x = leafCursor * (NODE_W + H_GAP);
                leafCursor++;
            } else {
                for (let i = 0; i < node.children.length; i++) {
                    assignX(node.children[i]);
                }
                const first = node.children[0].x;
                const last = node.children[node.children.length - 1].x;
                node.x = (first + last) / 2;
            }
        }

        assignX(root);

        // Centraliza a raiz em X = 0
        const rootOffsetX = root.x;
        for (let i = 0; i < allNodes.length; i++) {
            allNodes[i].x -= rootOffsetX;
        }
    }

    /* ========================================================================
       4. RENDERIZAÇÃO VETORIAL SVG (MINI-TABULEIROS 3x3 + ARESTAS CURVAS)
       ======================================================================== */
    function createSvgElement(tag, attrs) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const key in attrs) {
            el.setAttribute(key, attrs[key]);
        }
        return el;
    }

    function renderGraph() {
        edgesLayer.innerHTML = '';
        nodesLayer.innerHTML = '';

        // 1. Desenha arestas
        for (let i = 0; i < allEdges.length; i++) {
            const edge = allEdges[i];
            const x1 = edge.source.x;
            const y1 = edge.source.y + NODE_H / 2;
            const x2 = edge.target.x;
            const y2 = edge.target.y - NODE_H / 2;
            const midY = (y1 + y2) / 2;

            const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
            const path = createSvgElement('path', {
                d: d,
                class: 'edge',
                'data-source': edge.source.id,
                'data-target': edge.target.id
            });

            edgesLayer.appendChild(path);
        }

        // 2. Desenha vértices (mini-tabuleiros 3x3)
        for (let i = 0; i < allNodes.length; i++) {
            const node = allNodes[i];
            const g = createSvgElement('g', {
                class: 'node-group',
                'data-id': node.id,
                transform: `translate(${node.x - NODE_W / 2}, ${node.y - NODE_H / 2})`
            });

            if (node.isTerminal) {
                g.classList.add('terminal');
            } else {
                g.classList.add(node.turn === 'X' ? 'turn-max' : 'turn-min');
            }

            // Moldura externa do nó
            const bg = createSvgElement('rect', {
                x: 0,
                y: 0,
                width: NODE_W,
                height: NODE_H,
                rx: 6,
                class: 'node-bg'
            });
            g.appendChild(bg);

            // Grade 3x3 interna
            const bx = (NODE_W - BOARD_SIZE) / 2;
            const by = 5;
            const cell = BOARD_SIZE / 3;

            for (let line = 1; line <= 2; line++) {
                g.appendChild(createSvgElement('line', {
                    x1: bx + line * cell,
                    y1: by,
                    x2: bx + line * cell,
                    y2: by + BOARD_SIZE,
                    class: 'grid-line'
                }));
                g.appendChild(createSvgElement('line', {
                    x1: bx,
                    y1: by + line * cell,
                    x2: bx + BOARD_SIZE,
                    y2: by + line * cell,
                    class: 'grid-line'
                }));
            }

            // Peças X e O no mini-tabuleiro
            for (let idx = 0; idx < 9; idx++) {
                const mark = node.board[idx];
                if (!mark) continue;
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                const cx = bx + col * cell + cell / 2;
                const cy = by + row * cell + cell / 2;
                const r = cell * 0.28;

                if (mark === 'X') {
                    g.appendChild(createSvgElement('line', {
                        x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r, class: 'mark-x'
                    }));
                    g.appendChild(createSvgElement('line', {
                        x1: cx + r, y1: cy - r, x2: cx - r, y2: cy + r, class: 'mark-x'
                    }));
                } else {
                    g.appendChild(createSvgElement('circle', {
                        cx: cx, cy: cy, r: r, class: 'mark-o'
                    }));
                }
            }

            // Valor Minimax propagado na base do nó
            const valText = node.value > 0 ? `+${node.value}` : `${node.value}`;
            const valClass = node.value > 0 ? 'val-pos' : (node.value < 0 ? 'val-neg' : 'val-zero');
            const label = createSvgElement('text', {
                x: NODE_W / 2,
                y: NODE_H - 6,
                class: `val-badge ${valClass}`
            });
            label.textContent = valText;
            g.appendChild(label);

            // Clique no vértice destaca a sequência ótima até a folha
            g.addEventListener('click', (e) => {
                e.stopPropagation();
                if (hasMovedDuringDrag) return;
                selectPrincipalVariation(node);
            });

            nodesLayer.appendChild(g);
        }

        if (selectedNodeId !== null && allNodes[selectedNodeId]) {
            selectPrincipalVariation(allNodes[selectedNodeId]);
        }
    }

    /* ========================================================================
       5. DESTAQUE DA SEQUÊNCIA ÓTIMA (PRINCIPAL VARIATION)
       ======================================================================== */
    function selectPrincipalVariation(startNode) {
        selectedNodeId = startNode.id;

        const highlightedNodeIds = new Set();
        const highlightedEdgeIds = new Set();

        let curr = startNode;
        while (curr) {
            highlightedNodeIds.add(curr.id);
            if (curr.bestChild) {
                highlightedEdgeIds.add(`${curr.id}-${curr.bestChild.id}`);
            }
            curr = curr.bestChild;
        }

        // Atualiza nós
        const nodeEls = nodesLayer.querySelectorAll('.node-group');
        nodeEls.forEach((el) => {
            const id = Number(el.getAttribute('data-id'));
            el.classList.remove('highlighted', 'dimmed', 'selected-root');
            if (highlightedNodeIds.has(id)) {
                el.classList.add('highlighted');
                if (id === startNode.id) {
                    el.classList.add('selected-root');
                }
            } else {
                el.classList.add('dimmed');
            }
        });

        // Atualiza arestas
        const edgeEls = edgesLayer.querySelectorAll('.edge');
        edgeEls.forEach((el) => {
            const edgeKey = `${el.getAttribute('data-source')}-${el.getAttribute('data-target')}`;
            el.classList.remove('highlighted', 'dimmed');
            if (highlightedEdgeIds.has(edgeKey)) {
                el.classList.add('highlighted');
            } else {
                el.classList.add('dimmed');
            }
        });
    }

    function clearSelection() {
        selectedNodeId = null;
        nodesLayer.querySelectorAll('.node-group').forEach((el) => {
            el.classList.remove('highlighted', 'dimmed', 'selected-root');
        });
        edgesLayer.querySelectorAll('.edge').forEach((el) => {
            el.classList.remove('highlighted', 'dimmed');
        });
    }

    /* ========================================================================
       6. ZOOM, PAN E ENQUADRAMENTO AUTOMÁTICO
       ======================================================================== */
    function applyTransform() {
        viewport.setAttribute(
            'transform',
            `translate(${transform.x}, ${transform.y}) scale(${transform.k})`
        );
    }

    function resetView() {
        if (allNodes.length === 0) return;

        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (let i = 0; i < allNodes.length; i++) {
            const n = allNodes[i];
            if (n.x - NODE_W / 2 < minX) minX = n.x - NODE_W / 2;
            if (n.x + NODE_W / 2 > maxX) maxX = n.x + NODE_W / 2;
            if (n.y - NODE_H / 2 < minY) minY = n.y - NODE_H / 2;
            if (n.y + NODE_H / 2 > maxY) maxY = n.y + NODE_H / 2;
        }

        const graphW = maxX - minX;
        const graphH = maxY - minY;
        const vw = svg.clientWidth || window.innerWidth;
        const vh = svg.clientHeight || window.innerHeight;
        const padX = 48;
        const padTop = 76;
        const padBottom = 36;

        const scaleX = (vw - padX * 2) / graphW;
        const scaleY = (vh - padTop - padBottom) / graphH;
        const k = Math.min(scaleX, scaleY, 1.35);

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        transform.k = k;
        transform.x = vw / 2 - centerX * k;
        transform.y = (vh + padTop - padBottom) / 2 - centerY * k;
        applyTransform();
    }

    // Pan via arraste no fundo
    svg.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        isDragging = true;
        hasMovedDuringDrag = false;
        dragStart.x = e.clientX - transform.x;
        dragStart.y = e.clientY - transform.y;
        svg.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        if (Math.abs(dx - transform.x) > 3 || Math.abs(dy - transform.y) > 3) {
            hasMovedDuringDrag = true;
        }
        transform.x = dx;
        transform.y = dy;
        applyTransform();
    });

    window.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        svg.classList.remove('dragging');
        if (!hasMovedDuringDrag && e.target === svg) {
            clearSelection();
        }
    });

    // Zoom suave centrado no ponteiro do mouse
    svg.addEventListener('wheel', (e) => {
        e.preventDefault();
        const zoomFactor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        const newK = Math.min(Math.max(transform.k * zoomFactor, 0.15), 4);

        const rect = svg.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        transform.x = mx - ((mx - transform.x) / transform.k) * newK;
        transform.y = my - ((my - transform.y) / transform.k) * newK;
        transform.k = newK;
        applyTransform();
    }, { passive: false });

    /* ========================================================================
       7. MODO DEPURAÇÃO (PASSO A PASSO DO MINIMAX)
       ======================================================================== */
    function formatVal(v) {
        if (v === Infinity) return '+∞';
        if (v === -Infinity) return '-∞';
        return v > 0 ? `+${v}` : `${v}`;
    }

    function renderPseudocode() {
        pseudocodeEl.innerHTML = '';
        for (let i = 0; i < PSEUDOCODE_LINES.length; i++) {
            const line = document.createElement('div');
            line.className = 'pseudo-line';
            line.setAttribute('data-line', String(i + 1));

            const ln = document.createElement('span');
            ln.className = 'pseudo-ln';
            ln.textContent = String(i + 1);

            const code = document.createElement('span');
            code.className = 'pseudo-code';
            code.textContent = PSEUDOCODE_LINES[i];

            line.appendChild(ln);
            line.appendChild(code);
            pseudocodeEl.appendChild(line);
        }
    }

    function recordMinimaxSteps(root) {
        const steps = [];
        const stack = [];
        const settled = {};

        function pushStep(line, node, note) {
            steps.push({
                line: line,
                nodeId: node.id,
                note: note,
                stack: stack.slice(),
                settled: Object.assign({}, settled)
            });
        }

        function trace(node) {
            stack.push(node.id);
            pushStep(1, node, `Entra em minimax(#${node.id})`);
            pushStep(2, node, `Verifica se #${node.id} é terminal`);

            if (node.isTerminal) {
                settled[node.id] = node.value;
                pushStep(3, node, `Nó terminal #${node.id}: retorna ${formatVal(node.value)}`);
                stack.pop();
                return node.value;
            }

            const isMax = node.turn === 'X';
            pushStep(4, node, `Turno em #${node.id}: ${isMax ? 'MAX (X)' : 'MIN (O)'}`);

            if (isMax) {
                let best = -Infinity;
                pushStep(5, node, `#${node.id}: melhor = -∞`);
                for (let i = 0; i < node.children.length; i++) {
                    const child = node.children[i];
                    pushStep(6, node, `#${node.id}: chama minimax(#${child.id})`);
                    const val = trace(child);
                    const prev = best;
                    if (val > best) best = val;
                    pushStep(7, node, `#${node.id}: max(${formatVal(prev)}, ${formatVal(val)}) = ${formatVal(best)}`);
                }
                settled[node.id] = best;
                pushStep(8, node, `#${node.id} retorna ${formatVal(best)}`);
                stack.pop();
                return best;
            } else {
                pushStep(9, node, `#${node.id}: entra no ramo MIN`);
                let best = Infinity;
                pushStep(10, node, `#${node.id}: melhor = +∞`);
                for (let i = 0; i < node.children.length; i++) {
                    const child = node.children[i];
                    pushStep(11, node, `#${node.id}: chama minimax(#${child.id})`);
                    const val = trace(child);
                    const prev = best;
                    if (val < best) best = val;
                    pushStep(12, node, `#${node.id}: min(${formatVal(prev)}, ${formatVal(val)}) = ${formatVal(best)}`);
                }
                settled[node.id] = best;
                pushStep(13, node, `#${node.id} retorna ${formatVal(best)}`);
                stack.pop();
                return best;
            }
        }

        trace(root);
        return steps;
    }

    function applyDebugStep() {
        if (!debugMode || debugSteps.length === 0) return;
        const step = debugSteps[debugStepIndex];
        const stackSet = new Set(step.stack);

        // Destaca a linha do pseudocódigo
        pseudocodeEl.querySelectorAll('.pseudo-line').forEach((el) => {
            el.classList.toggle('active', Number(el.getAttribute('data-line')) === step.line);
        });

        dbgStepCounter.textContent = `${debugStepIndex + 1} / ${debugSteps.length}`;
        dbgStatus.textContent = step.note;

        // Atualiza nós na árvore
        nodesLayer.querySelectorAll('.node-group').forEach((el) => {
            const id = Number(el.getAttribute('data-id'));
            el.classList.remove('dbg-current', 'dbg-stack', 'dbg-unvisited', 'highlighted', 'dimmed', 'selected-root');

            if (id === step.nodeId) {
                el.classList.add('dbg-current');
            } else if (stackSet.has(id)) {
                el.classList.add('dbg-stack');
            } else if (!(id in step.settled)) {
                el.classList.add('dbg-unvisited');
            }

            const badge = el.querySelector('.val-badge');
            if (badge) {
                badge.classList.remove('val-pos', 'val-neg', 'val-zero');
                if (id in step.settled) {
                    const v = step.settled[id];
                    badge.textContent = formatVal(v);
                    badge.classList.add(v > 0 ? 'val-pos' : (v < 0 ? 'val-neg' : 'val-zero'));
                } else {
                    badge.textContent = '·';
                    badge.classList.add('val-zero');
                }
            }
        });

        // Atualiza arestas na árvore
        edgesLayer.querySelectorAll('.edge').forEach((el) => {
            const src = Number(el.getAttribute('data-source'));
            const tgt = Number(el.getAttribute('data-target'));
            el.classList.remove('dbg-stack', 'dbg-unvisited', 'highlighted', 'dimmed');

            if (stackSet.has(src) && stackSet.has(tgt)) {
                el.classList.add('dbg-stack');
            } else if (!(tgt in step.settled)) {
                el.classList.add('dbg-unvisited');
            }
        });
    }

    function pauseDebug() {
        if (debugTimer !== null) {
            clearInterval(debugTimer);
            debugTimer = null;
        }
        iconPlay.classList.remove('is-hidden');
        iconPause.classList.add('is-hidden');
    }

    function playDebug() {
        if (debugStepIndex >= debugSteps.length - 1) {
            debugStepIndex = 0;
            applyDebugStep();
        }
        pauseDebug();
        iconPlay.classList.add('is-hidden');
        iconPause.classList.remove('is-hidden');
        const intervalMs = Number(dbgSpeedSelect.value);
        debugTimer = setInterval(() => {
            if (debugStepIndex < debugSteps.length - 1) {
                debugStepIndex++;
                applyDebugStep();
            } else {
                pauseDebug();
            }
        }, intervalMs);
    }

    function toggleDebugMode() {
        debugMode = !debugMode;
        pauseDebug();
        document.body.classList.toggle('debug-mode', debugMode);
        btnDebug.classList.toggle('active', debugMode);

        if (debugMode) {
            selectedNodeId = null;
            debugStepIndex = 0;
            applyDebugStep();
        } else {
            renderGraph();
        }
        resetView();
    }

    /* ========================================================================
       8. INICIALIZAÇÃO E EVENTOS DE CONTROLE
       ======================================================================== */
    function initNewTree() {
        pauseDebug();
        selectedNodeId = null;
        const initialBoard = generateValidInitialBoard(emptyCount);
        buildGameTree(initialBoard);
        computeTreeLayout(rootNode);
        debugSteps = recordMinimaxSteps(rootNode);
        debugStepIndex = 0;
        renderGraph();
        if (debugMode) {
            applyDebugStep();
        }
        resetView();
    }

    emptyCountSelect.addEventListener('change', (e) => {
        emptyCount = Number(e.target.value);
        initNewTree();
    });

    btnNewState.addEventListener('click', initNewTree);

    btnResetView.addEventListener('click', resetView);

    btnFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    });

    document.addEventListener('fullscreenchange', () => {
        const isFullscreen = Boolean(document.fullscreenElement);
        btnFullscreen.classList.toggle('active', isFullscreen);
        btnFullscreen.title = isFullscreen ? 'Sair da tela cheia' : 'Tela cheia';
        btnFullscreen.setAttribute('aria-label', btnFullscreen.title);
        iconMaximize.classList.toggle('is-hidden', isFullscreen);
        iconMinimize.classList.toggle('is-hidden', !isFullscreen);
    });

    window.addEventListener('resize', resetView);

    btnDebug.addEventListener('click', toggleDebugMode);

    btnDbgPlay.addEventListener('click', () => {
        if (debugTimer !== null) pauseDebug();
        else playDebug();
    });

    btnDbgStep.addEventListener('click', () => {
        pauseDebug();
        if (debugStepIndex < debugSteps.length - 1) {
            debugStepIndex++;
            applyDebugStep();
        }
    });

    btnDbgPrev.addEventListener('click', () => {
        pauseDebug();
        if (debugStepIndex > 0) {
            debugStepIndex--;
            applyDebugStep();
        }
    });

    btnDbgReset.addEventListener('click', () => {
        pauseDebug();
        debugStepIndex = 0;
        applyDebugStep();
    });

    dbgSpeedSelect.addEventListener('change', () => {
        if (debugTimer !== null) playDebug();
    });

    renderPseudocode();
    initNewTree();
})();


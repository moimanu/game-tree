import { getPrincipalVariation } from '../domain/gameTree.js';
import { formatMinimaxValue } from '../domain/minimaxTrace.js';
import { TREE_METRICS } from './treeLayout.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgElement(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
        el.setAttribute(key, val);
    }
    return el;
}

function getValueClass(value) {
    if (value > 0) return 'val-pos';
    if (value < 0) return 'val-neg';
    return 'val-zero';
}

function renderMiniBoard(group, board) {
    const { nodeWidth, boardSize } = TREE_METRICS;
    const bx = (nodeWidth - boardSize) / 2;
    const by = 5;
    const cell = boardSize / 3;

    for (let line = 1; line <= 2; line++) {
        group.appendChild(createSvgElement('line', {
            x1: bx + line * cell,
            y1: by,
            x2: bx + line * cell,
            y2: by + boardSize,
            class: 'grid-line'
        }));
        group.appendChild(createSvgElement('line', {
            x1: bx,
            y1: by + line * cell,
            x2: bx + boardSize,
            y2: by + line * cell,
            class: 'grid-line'
        }));
    }

    for (let idx = 0; idx < 9; idx++) {
        const mark = board[idx];
        if (!mark) continue;
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const cx = bx + col * cell + cell / 2;
        const cy = by + row * cell + cell / 2;
        const r = cell * 0.28;

        if (mark === 'X') {
            group.appendChild(createSvgElement('line', {
                x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r, class: 'mark-x'
            }));
            group.appendChild(createSvgElement('line', {
                x1: cx + r, y1: cy - r, x2: cx - r, y2: cy + r, class: 'mark-x'
            }));
        } else {
            group.appendChild(createSvgElement('circle', {
                cx, cy, r, class: 'mark-o'
            }));
        }
    }
}

export function createSvgGraphView({ edgesLayer, nodesLayer, onNodeSelect, shouldIgnoreClick }) {
    function render(nodes, edges, selectedNodeId) {
        edgesLayer.innerHTML = '';
        nodesLayer.innerHTML = '';

        const { nodeWidth, nodeHeight } = TREE_METRICS;

        for (let i = 0; i < edges.length; i++) {
            const edge = edges[i];
            const x1 = edge.source.x;
            const y1 = edge.source.y + nodeHeight / 2;
            const x2 = edge.target.x;
            const y2 = edge.target.y - nodeHeight / 2;
            const midY = (y1 + y2) / 2;

            edgesLayer.appendChild(createSvgElement('path', {
                d: `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`,
                class: 'edge',
                'data-source': edge.source.id,
                'data-target': edge.target.id
            }));
        }

        for (let i = 0; i < nodes.length; i++) {
            const node = nodes[i];
            const g = createSvgElement('g', {
                class: 'node-group',
                'data-id': node.id,
                transform: `translate(${node.x - nodeWidth / 2}, ${node.y - nodeHeight / 2})`
            });

            if (node.isTerminal) {
                g.classList.add('terminal');
            } else {
                g.classList.add(node.turn === 'X' ? 'turn-max' : 'turn-min');
            }

            g.appendChild(createSvgElement('rect', {
                x: 0,
                y: 0,
                width: nodeWidth,
                height: nodeHeight,
                rx: 6,
                class: 'node-bg'
            }));

            renderMiniBoard(g, node.board);

            const label = createSvgElement('text', {
                x: nodeWidth / 2,
                y: nodeHeight - 6,
                class: `val-badge ${getValueClass(node.value)}`
            });
            label.textContent = node.value > 0 ? `+${node.value}` : `${node.value}`;
            g.appendChild(label);

            g.addEventListener('click', (e) => {
                e.stopPropagation();
                if (shouldIgnoreClick()) return;
                onNodeSelect(node);
            });

            nodesLayer.appendChild(g);
        }

        if (selectedNodeId !== null && nodes[selectedNodeId]) {
            highlightPrincipalVariation(nodes[selectedNodeId]);
        }
    }

    function highlightPrincipalVariation(startNode) {
        const { nodeIds, edgeIds } = getPrincipalVariation(startNode);

        nodesLayer.querySelectorAll('.node-group').forEach((el) => {
            const id = Number(el.getAttribute('data-id'));
            el.classList.remove('highlighted', 'dimmed', 'selected-root');
            if (nodeIds.has(id)) {
                el.classList.add('highlighted');
                if (id === startNode.id) el.classList.add('selected-root');
            } else {
                el.classList.add('dimmed');
            }
        });

        edgesLayer.querySelectorAll('.edge').forEach((el) => {
            const edgeKey = `${el.getAttribute('data-source')}-${el.getAttribute('data-target')}`;
            el.classList.remove('highlighted', 'dimmed');
            el.classList.add(edgeIds.has(edgeKey) ? 'highlighted' : 'dimmed');
        });
    }

    function clearSelection() {
        nodesLayer.querySelectorAll('.node-group').forEach((el) => {
            el.classList.remove('highlighted', 'dimmed', 'selected-root');
        });
        edgesLayer.querySelectorAll('.edge').forEach((el) => {
            el.classList.remove('highlighted', 'dimmed');
        });
    }

    function applyDebugStep(step) {
        const stackSet = new Set(step.stack);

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
                    badge.textContent = formatMinimaxValue(v);
                    badge.classList.add(getValueClass(v));
                } else {
                    badge.textContent = '·';
                    badge.classList.add('val-zero');
                }
            }
        });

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

    return {
        render,
        highlightPrincipalVariation,
        clearSelection,
        applyDebugStep
    };
}


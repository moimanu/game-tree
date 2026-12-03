import { TREE_METRICS } from './treeLayout.js';

export function createViewportController({ svg, viewport, onBackgroundClick }) {
    const transform = { x: 0, y: 0, k: 1 };
    let isDragging = false;
    const dragStart = { x: 0, y: 0 };
    let movedDuringDrag = false;

    function applyTransform() {
        viewport.setAttribute(
            'transform',
            `translate(${transform.x}, ${transform.y}) scale(${transform.k})`
        );
    }

    function resetView(nodes) {
        if (!nodes || nodes.length === 0) return;

        const halfW = TREE_METRICS.nodeWidth / 2;
        const halfH = TREE_METRICS.nodeHeight / 2;
        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            if (n.x - halfW < minX) minX = n.x - halfW;
            if (n.x + halfW > maxX) maxX = n.x + halfW;
            if (n.y - halfH < minY) minY = n.y - halfH;
            if (n.y + halfH > maxY) maxY = n.y + halfH;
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

        transform.k = k;
        transform.x = vw / 2 - ((minX + maxX) / 2) * k;
        transform.y = (vh + padTop - padBottom) / 2 - ((minY + maxY) / 2) * k;
        applyTransform();
    }

    svg.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        isDragging = true;
        movedDuringDrag = false;
        dragStart.x = e.clientX - transform.x;
        dragStart.y = e.clientY - transform.y;
        svg.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        if (Math.abs(dx - transform.x) > 3 || Math.abs(dy - transform.y) > 3) {
            movedDuringDrag = true;
        }
        transform.x = dx;
        transform.y = dy;
        applyTransform();
    });

    window.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        svg.classList.remove('dragging');
        if (!movedDuringDrag && e.target === svg) {
            onBackgroundClick();
        }
    });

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

    return {
        resetView,
        hasMovedDuringDrag: () => movedDuringDrag
    };
}


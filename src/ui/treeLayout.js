export const TREE_METRICS = {
    nodeWidth: 46,
    nodeHeight: 60,
    boardSize: 34,
    horizontalGap: 14,
    verticalGap: 115
};

export function computeTreeLayout(root, nodes) {
    let leafCursor = 0;

    function assignX(node) {
        node.y = node.depth * TREE_METRICS.verticalGap;
        if (node.children.length === 0) {
            node.x = leafCursor * (TREE_METRICS.nodeWidth + TREE_METRICS.horizontalGap);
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

    const rootOffsetX = root.x;
    for (let i = 0; i < nodes.length; i++) {
        nodes[i].x -= rootOffsetX;
    }
}


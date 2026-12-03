import { generateValidInitialBoard } from '../domain/ticTacToe.js';
import { buildGameTree } from '../domain/gameTree.js';
import { recordMinimaxSteps } from '../domain/minimaxTrace.js';

export function createTreeSession(initialEmptyCount = 4) {
    const state = {
        emptyCount: initialEmptyCount,
        root: null,
        nodes: [],
        edges: [],
        selectedNodeId: null,
        debugMode: false,
        debugSteps: [],
        debugStepIndex: 0
    };

    function createNewTree(emptyCount = state.emptyCount) {
        state.emptyCount = emptyCount;
        state.selectedNodeId = null;
        const board = generateValidInitialBoard(state.emptyCount);
        const tree = buildGameTree(board);
        state.root = tree.root;
        state.nodes = tree.nodes;
        state.edges = tree.edges;
        state.debugSteps = recordMinimaxSteps(state.root);
        state.debugStepIndex = 0;
        return state;
    }

    function selectNode(nodeId) {
        state.selectedNodeId = nodeId;
        return state.nodes[nodeId] || null;
    }

    function clearSelection() {
        state.selectedNodeId = null;
    }

    function toggleDebugMode() {
        state.debugMode = !state.debugMode;
        if (state.debugMode) {
            state.selectedNodeId = null;
            state.debugStepIndex = 0;
        }
        return state.debugMode;
    }

    function stepForward() {
        if (state.debugStepIndex < state.debugSteps.length - 1) {
            state.debugStepIndex++;
            return true;
        }
        return false;
    }

    function stepBackward() {
        if (state.debugStepIndex > 0) {
            state.debugStepIndex--;
            return true;
        }
        return false;
    }

    function resetDebug() {
        state.debugStepIndex = 0;
    }

    function getCurrentDebugStep() {
        if (!state.debugMode || state.debugSteps.length === 0) return null;
        return {
            step: state.debugSteps[state.debugStepIndex],
            index: state.debugStepIndex,
            total: state.debugSteps.length
        };
    }

    return {
        state,
        createNewTree,
        selectNode,
        clearSelection,
        toggleDebugMode,
        stepForward,
        stepBackward,
        resetDebug,
        getCurrentDebugStep
    };
}


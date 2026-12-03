import { createTreeSession } from './application/treeSession.js';
import { createPresentationSession } from './application/presentationSession.js';
import { computeTreeLayout } from './ui/treeLayout.js';
import { createSvgGraphView } from './ui/svgGraphView.js';
import { createViewportController } from './ui/viewportController.js';
import { createDebugPanelView } from './ui/debugPanelView.js';
import { createSeminarView } from './ui/seminarView.js';

const treeSession = createTreeSession(4);
const presentationSession = createPresentationSession();

const el = {
    canvas: document.getElementById('canvas'),
    viewport: document.getElementById('viewport'),
    edgesLayer: document.getElementById('edgesLayer'),
    nodesLayer: document.getElementById('nodesLayer'),
    emptyCountSelect: document.getElementById('emptyCountSelect'),
    btnNewState: document.getElementById('btnNewState'),
    btnResetView: document.getElementById('btnResetView'),
    btnFullscreen: document.getElementById('btnFullscreen'),
    iconMaximize: document.getElementById('iconMaximize'),
    iconMinimize: document.getElementById('iconMinimize'),
    btnDebug: document.getElementById('btnDebug'),
    btnSeminar: document.getElementById('btnSeminar'),
    pseudocode: document.getElementById('pseudocode'),
    dbgStepCounter: document.getElementById('dbgStepCounter'),
    dbgStatus: document.getElementById('dbgStatus'),
    btnDbgReset: document.getElementById('btnDbgReset'),
    btnDbgPrev: document.getElementById('btnDbgPrev'),
    btnDbgPlay: document.getElementById('btnDbgPlay'),
    btnDbgStep: document.getElementById('btnDbgStep'),
    dbgSpeedSelect: document.getElementById('dbgSpeedSelect'),
    iconPlay: document.getElementById('iconPlay'),
    iconPause: document.getElementById('iconPause'),
    seminarOverlay: document.getElementById('seminarOverlay'),
    seminarSlideImage: document.getElementById('seminarSlideImage'),
    seminarCounter: document.getElementById('seminarCounter'),
    btnSlidePrev: document.getElementById('btnSlidePrev'),
    btnSlideNext: document.getElementById('btnSlideNext'),
    speechText: document.getElementById('speechText'),
    speechPage: document.getElementById('speechPage')
};

let graphView = null;

const viewportCtrl = createViewportController({
    svg: el.canvas,
    viewport: el.viewport,
    onBackgroundClick: () => {
        treeSession.clearSelection();
        graphView.clearSelection();
    }
});

graphView = createSvgGraphView({
    edgesLayer: el.edgesLayer,
    nodesLayer: el.nodesLayer,
    shouldIgnoreClick: viewportCtrl.hasMovedDuringDrag,
    onNodeSelect: (node) => {
        const selected = treeSession.selectNode(node.id);
        if (selected) graphView.highlightPrincipalVariation(selected);
    }
});

const debugPanel = createDebugPanelView({
    pseudocodeEl: el.pseudocode,
    stepCounterEl: el.dbgStepCounter,
    statusEl: el.dbgStatus,
    speedSelectEl: el.dbgSpeedSelect,
    iconPlayEl: el.iconPlay,
    iconPauseEl: el.iconPause
});

const seminarView = createSeminarView({
    overlayEl: el.seminarOverlay,
    slideImageEl: el.seminarSlideImage,
    counterEl: el.seminarCounter,
    btnPrevEl: el.btnSlidePrev,
    btnNextEl: el.btnSlideNext,
    speechTextEl: el.speechText,
    speechPageEl: el.speechPage
});

function syncDebugStep() {
    const debugState = treeSession.getCurrentDebugStep();
    if (!debugState) return;
    debugPanel.updateStep(debugState);
    graphView.applyDebugStep(debugState.step);
}

function initNewTree() {
    debugPanel.pause();
    const state = treeSession.createNewTree(treeSession.state.emptyCount);
    computeTreeLayout(state.root, state.nodes);
    graphView.render(state.nodes, state.edges, state.selectedNodeId);
    if (state.debugMode) syncDebugStep();
    viewportCtrl.resetView(state.nodes);
}

function renderSeminar() {
    const snapshot = presentationSession.getSnapshot();
    seminarView.render(snapshot);
    document.body.classList.toggle('seminar-mode', snapshot.isOpen);
    el.btnSeminar.classList.toggle('active', snapshot.isOpen);
    el.btnSeminar.textContent = snapshot.isOpen ? 'Ver Árvore' : 'Apresentação';
}

function toggleDebugMode() {
    if (presentationSession.getSnapshot().isOpen) {
        presentationSession.close();
        renderSeminar();
    }

    debugPanel.pause();
    const isDebug = treeSession.toggleDebugMode();
    document.body.classList.toggle('debug-mode', isDebug);
    el.btnDebug.classList.toggle('active', isDebug);

    if (isDebug) {
        syncDebugStep();
    } else {
        graphView.render(
            treeSession.state.nodes,
            treeSession.state.edges,
            treeSession.state.selectedNodeId
        );
    }
    viewportCtrl.resetView(treeSession.state.nodes);
}

function playDebug() {
    if (treeSession.state.debugStepIndex >= treeSession.state.debugSteps.length - 1) {
        treeSession.resetDebug();
        syncDebugStep();
    }
    debugPanel.play(() => {
        const moved = treeSession.stepForward();
        if (moved) syncDebugStep();
        return moved;
    });
}

el.emptyCountSelect.addEventListener('change', (e) => {
    treeSession.state.emptyCount = Number(e.target.value);
    initNewTree();
});

el.btnNewState.addEventListener('click', initNewTree);
el.btnResetView.addEventListener('click', () => viewportCtrl.resetView(treeSession.state.nodes));
el.btnDebug.addEventListener('click', toggleDebugMode);

el.btnSeminar.addEventListener('click', () => {
    debugPanel.pause();
    presentationSession.toggle();
    renderSeminar();
});

el.btnSlidePrev.addEventListener('click', () => {
    if (presentationSession.prev()) renderSeminar();
});

el.btnSlideNext.addEventListener('click', () => {
    if (presentationSession.next()) renderSeminar();
});

document.addEventListener('keydown', (e) => {
    const snapshot = presentationSession.getSnapshot();
    if (!snapshot.isOpen) return;

    if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (presentationSession.next()) renderSeminar();
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (presentationSession.prev()) renderSeminar();
    } else if (e.key === 'Escape') {
        presentationSession.close();
        renderSeminar();
    }
});

el.btnFullscreen.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
    } else {
        document.exitFullscreen().catch(() => {});
    }
});

document.addEventListener('fullscreenchange', () => {
    const isFullscreen = Boolean(document.fullscreenElement);
    el.btnFullscreen.classList.toggle('active', isFullscreen);
    el.btnFullscreen.title = isFullscreen ? 'Sair da tela cheia' : 'Tela cheia';
    el.btnFullscreen.setAttribute('aria-label', el.btnFullscreen.title);
    el.iconMaximize.classList.toggle('is-hidden', isFullscreen);
    el.iconMinimize.classList.toggle('is-hidden', !isFullscreen);
});

el.btnDbgPlay.addEventListener('click', () => {
    if (debugPanel.isPlaying()) debugPanel.pause();
    else playDebug();
});

el.btnDbgStep.addEventListener('click', () => {
    debugPanel.pause();
    if (treeSession.stepForward()) syncDebugStep();
});

el.btnDbgPrev.addEventListener('click', () => {
    debugPanel.pause();
    if (treeSession.stepBackward()) syncDebugStep();
});

el.btnDbgReset.addEventListener('click', () => {
    debugPanel.pause();
    treeSession.resetDebug();
    syncDebugStep();
});

el.dbgSpeedSelect.addEventListener('change', () => {
    if (debugPanel.isPlaying()) playDebug();
});

window.addEventListener('resize', () => viewportCtrl.resetView(treeSession.state.nodes));

initNewTree();
renderSeminar();


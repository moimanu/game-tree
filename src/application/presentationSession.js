import { SEMINAR_SLIDES } from '../domain/seminarSlides.js';

export function createPresentationSession() {
    const state = {
        isOpen: false,
        currentIndex: 0
    };

    function open() {
        state.isOpen = true;
    }

    function close() {
        state.isOpen = false;
    }

    function toggle() {
        state.isOpen = !state.isOpen;
        return state.isOpen;
    }

    function next() {
        if (state.currentIndex < SEMINAR_SLIDES.length - 1) {
            state.currentIndex++;
            return true;
        }
        return false;
    }

    function prev() {
        if (state.currentIndex > 0) {
            state.currentIndex--;
            return true;
        }
        return false;
    }

    function getSnapshot() {
        return {
            isOpen: state.isOpen,
            index: state.currentIndex,
            total: SEMINAR_SLIDES.length,
            slide: SEMINAR_SLIDES[state.currentIndex]
        };
    }

    return {
        open,
        close,
        toggle,
        next,
        prev,
        getSnapshot
    };
}


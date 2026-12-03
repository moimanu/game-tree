export function createSeminarView({
    overlayEl,
    slideImageEl,
    counterEl,
    btnPrevEl,
    btnNextEl,
    speechTextEl,
    speechPageEl
}) {
    function render(snapshot) {
        const { isOpen, index, total, slide } = snapshot;

        overlayEl.classList.toggle('is-hidden', !isOpen);
        overlayEl.setAttribute('aria-hidden', String(!isOpen));

        if (!isOpen) return;

        slideImageEl.src = slide.image;
        slideImageEl.alt = `Slide ${slide.page}: ${slide.title}`;
        counterEl.textContent = `${index + 1} / ${total}`;
        btnPrevEl.disabled = index === 0;
        btnNextEl.disabled = index === total - 1;

        speechPageEl.textContent = `Slide ${slide.page}`;
        speechTextEl.textContent = slide.note;
    }

    return { render };
}


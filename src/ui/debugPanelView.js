import { PSEUDOCODE_LINES } from '../domain/minimaxTrace.js';

export function createDebugPanelView({
    pseudocodeEl,
    stepCounterEl,
    statusEl,
    speedSelectEl,
    iconPlayEl,
    iconPauseEl
}) {
    let timer = null;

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

    function updateStep(debugState) {
        if (!debugState) return;
        const { step, index, total } = debugState;

        pseudocodeEl.querySelectorAll('.pseudo-line').forEach((el) => {
            el.classList.toggle('active', Number(el.getAttribute('data-line')) === step.line);
        });

        stepCounterEl.textContent = `${index + 1} / ${total}`;
        statusEl.textContent = step.note;
    }

    function pause() {
        if (timer !== null) {
            clearInterval(timer);
            timer = null;
        }
        iconPlayEl.classList.remove('is-hidden');
        iconPauseEl.classList.add('is-hidden');
    }

    function play(onTick) {
        pause();
        iconPlayEl.classList.add('is-hidden');
        iconPauseEl.classList.remove('is-hidden');
        const intervalMs = Number(speedSelectEl.value);
        timer = setInterval(() => {
            const shouldContinue = onTick();
            if (!shouldContinue) {
                pause();
            }
        }, intervalMs);
    }

    function isPlaying() {
        return timer !== null;
    }

    renderPseudocode();

    return {
        updateStep,
        pause,
        play,
        isPlaying
    };
}


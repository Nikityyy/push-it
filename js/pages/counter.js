let _counterReps = 0;
let _counterName = '';
let _draftSaveTimer = null;

async function renderCounterPage() {
    const content = document.getElementById('app-content');

    // Restore draft
    const draft = await getDraft();
    if (draft) {
        _counterReps = draft.reps || 0;
        _counterName = draft.name || '';
    } else {
        _counterReps = 0;
        _counterName = '';
    }

    content.innerHTML = `
    <div class="page counter-page">
      <div class="exercise-name-section">
        <input 
          type="text" 
          id="exercise-name" 
          class="exercise-name-input" 
          placeholder="Übung eingeben …" 
          value="${escapeHtml(_counterName)}"
          autocomplete="off"
          spellcheck="false"
        >
      </div>

      <div class="counter-container">
        <div class="counter-display" id="counter-display">${_counterReps}</div>
        <div class="counter-label">Wiederholungen</div>

        <div class="counter-controls">
          <button class="counter-btn counter-btn-minus" id="btn-minus" aria-label="Minus">
            ${icon('minus', 28)}
          </button>
          <button class="counter-btn counter-btn-plus" id="btn-plus" aria-label="Plus">
            ${icon('plus', 28)}
          </button>
        </div>

        <button class="counter-reset" id="btn-reset">
          ${icon('rotate-ccw', 14)}
          Zurücksetzen
        </button>
      </div>

      <div class="save-section">
        <button class="save-btn" id="btn-save" ${_counterReps === 0 ? 'disabled' : ''}>
          ${icon('check', 18)}
          Speichern
        </button>
      </div>
    </div>
  `;

    // Event listeners
    const display = document.getElementById('counter-display');
    const nameInput = document.getElementById('exercise-name');
    const btnMinus = document.getElementById('btn-minus');
    const btnPlus = document.getElementById('btn-plus');
    const btnReset = document.getElementById('btn-reset');
    const btnSave = document.getElementById('btn-save');

    function updateDisplay() {
        display.textContent = _counterReps;
        btnSave.disabled = _counterReps === 0;
    }

    function triggerBump(direction) {
        display.classList.remove('bump-up', 'bump-down');
        // Force reflow
        void display.offsetWidth;
        display.classList.add(direction === 'up' ? 'bump-up' : 'bump-down');
    }

    function scheduleDraftSave() {
        clearTimeout(_draftSaveTimer);
        _draftSaveTimer = setTimeout(() => {
            saveDraft({ name: _counterName, reps: _counterReps });
        }, 300);
    }

    btnPlus.addEventListener('click', () => {
        _counterReps++;
        if (window.haptic) window.haptic.trigger(15);
        triggerBump('up');
        updateDisplay();
        scheduleDraftSave();
    });

    btnMinus.addEventListener('click', () => {
        if (_counterReps > 0) {
            _counterReps--;
            if (window.haptic) window.haptic.trigger(10);
            triggerBump('down');
            updateDisplay();
            scheduleDraftSave();
        }
    });

    btnReset.addEventListener('click', () => {
        if (_counterReps === 0 && _counterName === '') return;
        if (window.haptic) window.haptic.trigger(20);
        _counterReps = 0;
        _counterName = '';
        nameInput.value = '';
        updateDisplay();
        scheduleDraftSave();
        showToast('Zurückgesetzt');
    });

    btnSave.addEventListener('click', async () => {
        if (_counterReps === 0) return;

        const name = _counterName.trim() || 'Übung';

        const entry = {
            entryId: uuid(),
            name: name,
            reps: _counterReps,
            date: new Date().toISOString()
        };

        await saveEntry(entry);
        await clearDraft();

        if (window.haptic) window.haptic.trigger(30);
        showToast(`${entry.reps}× ${escapeHtml(entry.name)} gespeichert ✓`);

        // Reset
        _counterReps = 0;
        _counterName = '';
        nameInput.value = '';
        updateDisplay();
    });

    nameInput.addEventListener('input', () => {
        _counterName = nameInput.value;
        scheduleDraftSave();
    });

    // Cleanup function
    return () => {
        clearTimeout(_draftSaveTimer);
        // Save draft on navigate away
        saveDraft({ name: _counterName, reps: _counterReps });
    };
}

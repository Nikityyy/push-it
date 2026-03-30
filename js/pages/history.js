async function renderHistoryPage() {
    const content = document.getElementById('app-content');
    const entries = await getAllEntries();

    // Calculate stats
    const totalEntries = entries.length;
    const totalReps = entries.reduce((sum, e) => sum + e.reps, 0);
    const avgReps = totalEntries > 0 ? Math.round(totalReps / totalEntries) : 0;

    content.innerHTML = `
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">Verlauf</h1>
        <span class="badge">${totalEntries} ${totalEntries === 1 ? 'Eintrag' : 'Einträge'}</span>
      </div>

      ${totalEntries > 0 ? `
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${totalEntries}</div>
            <div class="stat-label">Einträge</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${totalReps}</div>
            <div class="stat-label">Gesamt Reps</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${avgReps}</div>
            <div class="stat-label">⌀ Reps</div>
          </div>
        </div>
      ` : ''}

      <div class="history-list" id="history-list">
        ${totalEntries === 0 ? `
          <div class="empty-state">
            <div class="empty-state-icon">${icon('inbox', 48)}</div>
            <div class="empty-state-text">Noch keine Einträge</div>
            <div class="empty-state-sub">Zähle deine Reps und speichere sie hier.</div>
          </div>
        ` : entries.map(entry => `
          <div class="card history-entry" data-id="${entry.entryId}">
            <div class="history-entry-left">
              <div class="history-entry-name">${escapeHtml(entry.name)}</div>
              <div class="history-entry-date">${formatDateTimeDE(entry.date)}</div>
            </div>
            <div class="history-entry-right">
              <div>
                <span class="history-entry-reps">${entry.reps}</span>
                <span class="history-entry-reps-label">Reps</span>
              </div>
              <button class="history-entry-delete" data-delete="${entry.entryId}" aria-label="Eintrag löschen">
                ${icon('trash-2', 16)}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

    // Delete handlers
    document.getElementById('history-list').addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('[data-delete]');
        if (!deleteBtn) return;

        const entryId = deleteBtn.dataset.delete;
        const entryCard = deleteBtn.closest('.history-entry');
        const entryName = entryCard.querySelector('.history-entry-name').textContent;

        if (window.haptic) window.haptic.trigger(15);

        showModal({
            title: 'Eintrag löschen',
            body: `<p>„${escapeHtml(entryName)}" wirklich löschen?</p>`,
            confirmText: 'Löschen',
            cancelText: 'Abbrechen',
            danger: true,
            onConfirm: async () => {
                await deleteEntry(entryId);
                if (window.haptic) window.haptic.trigger(20);
                showToast('Eintrag gelöscht');
                renderHistoryPage();
            }
        });
    });
}

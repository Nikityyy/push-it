async function renderSettingsPage() {
    const content = document.getElementById('app-content');
    const entries = await getAllEntries();

    content.innerHTML = `
    <div class="page">
      <div class="page-header">
        <h1 class="page-title">Einstellungen</h1>
      </div>

      <div class="settings-section">
        <div class="section-title">Daten</div>
        <div class="settings-row">
          <div class="settings-info">
            <span class="settings-label">Daten exportieren</span>
            <span class="text-muted text-small">Alle Einträge als JSON-Datei herunterladen.</span>
          </div>
          <button class="btn btn-ghost" id="btn-export">
            ${icon('download', 14)}
            Export
          </button>
        </div>
        <div class="settings-row">
          <div class="settings-info">
            <span class="settings-label">Daten importieren</span>
            <span class="text-muted text-small">JSON-Backup wiederherstellen.</span>
          </div>
          <label class="btn btn-ghost" style="cursor:pointer">
            ${icon('upload', 14)}
            Import
            <input type="file" accept=".json" id="btn-import" style="display:none">
          </label>
        </div>
        <div class="settings-row">
          <div class="settings-info">
            <span class="settings-label">Alle Daten löschen</span>
            <span class="text-muted text-small">${entries.length} ${entries.length === 1 ? 'Eintrag' : 'Einträge'} werden unwiderruflich gelöscht.</span>
          </div>
          <button class="btn btn-danger-ghost btn-sm" id="btn-clear">
            ${icon('trash-2', 14)}
            Löschen
          </button>
        </div>
      </div>

      <div class="settings-section">
        <div class="section-title">Über</div>
        <div class="about-info">
          <p><strong>Push It!</strong></p>
          <p class="text-muted text-small">Dein minimalistischer Rep-Counter.<br>Offline · Lokal · Privat</p>
          <p class="text-muted text-small">v1.0.0</p>
        </div>
      </div>
    </div>
  `;

    // Export
    document.getElementById('btn-export').addEventListener('click', async () => {
        const data = await exportAllData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pushit-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        if (window.haptic) window.haptic.trigger(20);
        showToast('Export gespeichert');
    });

    // Import
    document.getElementById('btn-import').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);
            await importAllData(data);
            if (window.haptic) window.haptic.trigger(20);
            showToast('Import erfolgreich');
            renderSettingsPage();
        } catch (err) {
            showToast('Import fehlgeschlagen');
        }
    });

    // Clear all
    document.getElementById('btn-clear').addEventListener('click', () => {
        if (window.haptic) window.haptic.trigger(15);
        showModal({
            title: 'Alle Daten löschen',
            body: '<p>Alle Einträge werden unwiderruflich gelöscht. Fortfahren?</p>',
            confirmText: 'Alles löschen',
            cancelText: 'Abbrechen',
            danger: true,
            onConfirm: async () => {
                await dbClear(STORES.entries);
                await clearDraft();
                if (window.haptic) window.haptic.trigger(30);
                showToast('Alle Daten gelöscht');
                renderSettingsPage();
            }
        });
    });
}

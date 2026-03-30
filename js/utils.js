function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
}

function formatDateDE(dateStr) {
    const d = new Date(dateStr);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
}

function formatDateTimeDE(dateStr) {
    const d = new Date(dateStr);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
}

function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/\n/g, '&#10;')
        .replace(/\r/g, '');
}

/* Simple SPA Router */
const Router = {
    _routes: {},
    _currentCleanup: null,

    register(path, handler) {
        this._routes[path] = handler;
    },

    navigate(path) {
        this._isNavigating = true;
        if (window.haptic) window.haptic.trigger(20);
        window.location.hash = path;
    },

    _resolve() {
        if (!this._isNavigating) {
            if (window.haptic) window.haptic.trigger(20);
        }
        this._isNavigating = false;

        const rawHash = window.location.hash.slice(1) || '/';
        const hash = rawHash.split('?')[0] || '/';
        const parts = hash.split('/').filter(Boolean);

        // Try exact match first
        if (this._routes[hash]) {
            this._run(hash, {});
            return;
        }

        // Try pattern match
        for (const [pattern, handler] of Object.entries(this._routes)) {
            const patternParts = pattern.split('/').filter(Boolean);
            if (patternParts.length !== parts.length) continue;

            const params = {};
            let match = true;
            for (let i = 0; i < patternParts.length; i++) {
                if (patternParts[i].startsWith(':')) {
                    params[patternParts[i].slice(1)] = parts[i];
                } else if (patternParts[i] !== parts[i]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                this._run(pattern, params);
                return;
            }
        }

        // Fallback
        this._run('/', {});
    },

    _run(pattern, params) {
        if (this._currentCleanup) {
            this._currentCleanup();
            this._currentCleanup = null;
        }
        const handler = this._routes[pattern];
        if (handler) {
            const cleanup = handler(params);
            if (typeof cleanup === 'function') {
                this._currentCleanup = cleanup;
            }
        }
    },

    init() {
        window.addEventListener('hashchange', () => this._resolve());
        this._resolve();
    }
};

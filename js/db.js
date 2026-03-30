const DB_NAME = 'pushit-db';
const DB_VERSION = 1;

const STORES = {
    entries: 'entries',
    draft: 'draft',
    settings: 'settings'
};

let _db = null;

function openDB() {
    if (_db) return Promise.resolve(_db);
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORES.entries)) {
                db.createObjectStore(STORES.entries, { keyPath: 'entryId' });
            }
            if (!db.objectStoreNames.contains(STORES.draft)) {
                db.createObjectStore(STORES.draft, { keyPath: 'key' });
            }
            if (!db.objectStoreNames.contains(STORES.settings)) {
                db.createObjectStore(STORES.settings, { keyPath: 'key' });
            }
        };
        req.onsuccess = (e) => { _db = e.target.result; resolve(_db); };
        req.onerror = (e) => reject(e.target.error);
    });
}

/* generic helpers */
async function dbPut(storeName, data) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.put(data);
        tx.oncomplete = () => resolve();
        tx.onerror = (e) => reject(e.target.error);
    });
}

async function dbGet(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = (e) => reject(e.target.error);
    });
}

async function dbGetAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = (e) => reject(e.target.error);
    });
}

async function dbDelete(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = (e) => reject(e.target.error);
    });
}

async function dbClear(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        store.clear();
        tx.oncomplete = () => resolve();
        tx.onerror = (e) => reject(e.target.error);
    });
}

/* ── Entries (saved reps) ── */
async function saveEntry(entry) {
    entry.savedAt = new Date().toISOString();
    await dbPut(STORES.entries, entry);
}

async function getAllEntries() {
    const all = await dbGetAll(STORES.entries);
    return all.sort((a, b) => new Date(b.date) - new Date(a.date));
}

async function deleteEntry(id) {
    return dbDelete(STORES.entries, id);
}

/* ── Draft (current counter state) ── */
async function saveDraft(draft) {
    await dbPut(STORES.draft, { key: 'current', ...draft, savedAt: new Date().toISOString() });
}

async function getDraft() {
    return dbGet(STORES.draft, 'current');
}

async function clearDraft() {
    return dbDelete(STORES.draft, 'current');
}

/* ── Export / Import ── */
async function exportAllData() {
    const entries = await dbGetAll(STORES.entries);
    return {
        version: 1,
        app: 'push-it',
        exportedAt: new Date().toISOString(),
        entries: entries
    };
}

async function importAllData(data) {
    if (!data || !data.entries) throw new Error('Ungültiges Datenformat');
    await dbClear(STORES.entries);
    for (const e of data.entries) {
        await dbPut(STORES.entries, e);
    }
}

/**
 * ExamSutra Client Storage Helper
 * - Uses fast sessionStorage for typical analyses.
 * - Seamlessly falls back to IndexedDB when a large multi-paper analysis
 *   exceeds sessionStorage's ~5 MB quota.
 * - Clear always wipes BOTH stores so zero data leaks between subjects.
 */

const SESSION_KEY = 'examsutra_active_analysis';
const IDB_NAME = 'examsutra_local_db';
const IDB_STORE = 'analysis';
const IDB_RECORD_KEY = 'active';

function hasIndexedDb() {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function openIdb() {
  return new Promise((resolve, reject) => {
    if (!hasIndexedDb()) return reject(new Error('IndexedDB unavailable'));
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function idbSet(value) {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(value, IDB_RECORD_KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

async function idbGet() {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(IDB_RECORD_KEY);
    req.onsuccess = () => { db.close(); resolve(req.result || null); };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

async function idbClear() {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(IDB_RECORD_KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

/**
 * Synchronously read sessionStorage for instant first paint (returns null if absent or fallback used).
 */
export function loadAnalysisSync() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Asynchronously read from IndexedDB when sessionStorage was empty/oversized.
 */
export async function loadAnalysisFallback() {
  try {
    return await idbGet();
  } catch {
    return null;
  }
}

/**
 * Persist analysis reliably (sessionStorage first, IndexedDB fallback on quota errors).
 * Returns `{ backend: 'sessionStorage' | 'indexedDB' | 'memory' }`.
 */
export async function saveAnalysis(data) {
  if (!data) {
    await clearAnalysisStorage();
    return { backend: 'cleared' };
  }

  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    // Keep IndexedDB clean when sessionStorage succeeds so they never diverge
    if (hasIndexedDb()) {
      idbClear().catch(() => {});
    }
    return { backend: 'sessionStorage' };
  } catch (err) {
    console.warn('[ExamSutra Storage] sessionStorage quota exceeded, switching to IndexedDB:', err?.message);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    try {
      await idbSet(data);
      return { backend: 'indexedDB' };
    } catch (idbErr) {
      console.warn('[ExamSutra Storage] IndexedDB fallback unavailable; keeping in memory only:', idbErr?.message);
      return { backend: 'memory' };
    }
  }
}

/**
 * Clear ALL saved analysis data across sessionStorage and IndexedDB.
 */
export async function clearAnalysisStorage() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
  try {
    await idbClear();
  } catch {
    // ignore
  }
}


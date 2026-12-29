export interface StoredTemplateRecord {
  templateId: string;
  savedAt: string;
  props: Record<string, unknown>;
}

const DB_NAME = 'remotion_template_gallery_db';
const DB_VERSION = 1;
const STORE_TEMPLATES = 'saved_templates';
const STORE_SETTINGS = 'settings';

let dbPromise: Promise<IDBDatabase> | null = null;

export function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  if (!isIndexedDbAvailable()) {
    return Promise.reject(new Error('IndexedDB is not available in this browser.'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_TEMPLATES)) {
        db.createObjectStore(STORE_TEMPLATES, { keyPath: 'templateId' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error ?? new Error('Failed to open IndexedDB.'));
    };
  });

  return dbPromise;
}

export async function loadAllSavedTemplates(): Promise<
  Record<string, { savedAt: string; props: Record<string, unknown> }>
> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_TEMPLATES, 'readonly');
    const store = tx.objectStore(STORE_TEMPLATES);
    const req = store.getAll();
    req.onsuccess = () => {
      const map: Record<string, { savedAt: string; props: Record<string, unknown> }> = {};
      for (const rec of (req.result || []) as StoredTemplateRecord[]) {
        if (rec && rec.templateId) {
          map[rec.templateId] = { savedAt: rec.savedAt, props: rec.props };
        }
      }
      resolve(map);
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to read saved templates.'));
  });
}

export async function putSavedTemplate(
  templateId: string,
  savedAt: string,
  props: Record<string, unknown>
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_TEMPLATES, 'readwrite');
    const store = tx.objectStore(STORE_TEMPLATES);
    const req = store.put({ templateId, savedAt, props } satisfies StoredTemplateRecord);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to save template to IndexedDB.'));
  });
}

export async function deleteSavedTemplate(templateId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_TEMPLATES, 'readwrite');
    const store = tx.objectStore(STORE_TEMPLATES);
    const req = store.delete(templateId);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error('Failed to delete template from IndexedDB.'));
  });
}

export async function getSetting<T>(key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SETTINGS, 'readonly');
    const store = tx.objectStore(STORE_SETTINGS);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result ? (req.result.value as T) : undefined);
    req.onerror = () => reject(req.error ?? new Error(`Failed to read setting "${key}".`));
  });
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SETTINGS, 'readwrite');
    const store = tx.objectStore(STORE_SETTINGS);
    const req = store.put({ key, value });
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error(`Failed to save setting "${key}".`));
  });
}

/**
 * One-time migration from legacy localStorage keys into IndexedDB.
 */
export async function migrateLocalStorageToIdb(keys: {
  templatesKey: string;
  brandThemeKey: string;
  customThemesKey: string;
}): Promise<void> {
  const alreadyMigrated = await getSetting<boolean>('migrated_from_local_storage');
  if (alreadyMigrated) return;

  try {
    const rawTemplates = localStorage.getItem(keys.templatesKey);
    if (rawTemplates) {
      const parsed = JSON.parse(rawTemplates) as Record<
        string,
        { savedAt?: string; props?: Record<string, unknown> }
      >;
      if (parsed && typeof parsed === 'object') {
        for (const [id, entry] of Object.entries(parsed)) {
          if (entry && entry.props) {
            await putSavedTemplate(id, entry.savedAt || new Date().toISOString(), entry.props);
          }
        }
      }
    }
  } catch {}

  try {
    const rawTheme = localStorage.getItem(keys.brandThemeKey);
    if (rawTheme) {
      await setSetting('brand_theme', JSON.parse(rawTheme));
    }
  } catch {}

  try {
    const rawCustomThemes = localStorage.getItem(keys.customThemesKey);
    if (rawCustomThemes) {
      await setSetting('custom_themes', JSON.parse(rawCustomThemes));
    }
  } catch {}

  await setSetting('migrated_from_local_storage', true);
}

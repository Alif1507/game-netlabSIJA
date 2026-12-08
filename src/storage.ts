import type { Lab, Level } from './lab.ts';

export type Save = { version: 1; level: Level; unlocked: boolean; completed: Level[]; labs: Partial<Record<Level, Lab>> };

const database = new Promise<IDBDatabase>((resolve, reject) => {
  try {
    const request = indexedDB.open('sija-netlab', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('progress');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  } catch (error) {
    reject(error);
  }
});

async function access(value?: Save) {
  const db = await database;
  return new Promise<unknown>((resolve, reject) => {
    const transaction = db.transaction('progress', value ? 'readwrite' : 'readonly');
    const store = transaction.objectStore('progress');
    const request = value ? store.put(value, 'classroom') : store.get('classroom');
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function load(): Promise<Save | undefined> {
  let candidate: unknown;
  try {
    candidate = await access();
  } catch {
    try { candidate = JSON.parse(localStorage.getItem('sija-netlab') ?? 'null'); } catch { return; }
  }
  const value = candidate as Save | undefined;
  if (value?.version === 1 && (value.level === 1 || value.level === 2) && value.labs && Array.isArray(value.completed)) return value;
}

let queue = Promise.resolve(true);
export function save(value: Save) {
  const snapshot = structuredClone(value);
  queue = queue.then(async () => {
    try {
      await access(snapshot);
      return true;
    } catch {
      try {
        localStorage.setItem('sija-netlab', JSON.stringify(snapshot));
        return true;
      } catch {
        return false;
      }
    }
  });
  return queue;
}

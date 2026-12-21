import { openDB, type IDBPTransaction } from 'idb';
import {
  emptyRecord,
  recordSchema,
  intervalSchema,
  parseBackup,
  epoch,
  defaultIntervals,
  type LearningRecord,
  type Backup,
  type Snapshot,
} from './schema.ts';
import { mergeBackups, mergeNotes } from './merge.ts';
export { emptyRecord, defaultIntervals, type LearningRecord };

const database = () =>
  openDB('not-just-a-wrapper', 3, {
    async upgrade(db, oldVersion, _newVersion, tx) {
      if (oldVersion < 1) db.createObjectStore('learning', { keyPath: 'lessonId' });
      if (oldVersion < 2) db.createObjectStore('preferences');
      if (oldVersion > 0 && oldVersion < 3) {
        const store = tx.objectStore('learning');
        for (const row of await store.getAll()) {
          await store.put({ ...row, updatedAt: row.lastVisitedAt });
        }
        const prefs = tx.objectStore('preferences');
        if (await prefs.get('reviewIntervals'))
          await prefs.put(new Date(1).toISOString(), 'intervalsUpdatedAt');
      }
    },
  });

type Tx = IDBPTransaction<unknown, string[], 'readwrite'>;
async function transact<T>(fn: (tx: Tx) => Promise<T>, local = true) {
  const db = await database();
  try {
    const tx = db.transaction(['learning', 'preferences'], 'readwrite');
    let value: T;
    try {
      value = await fn(tx);
      if (local) await tx.objectStore('preferences').put(true, 'pending');
      await tx.done;
    } catch (e) {
      try {
        tx.abort();
      } catch {
        /* Already closed */
      }
      await tx.done.catch(() => {});
      throw e;
    }
    if (local) {
      window.dispatchEvent(new Event('learning-change'));
      window.dispatchEvent(new Event('learning-local'));
    }
    return value;
  } finally {
    db.close();
  }
}

export async function records(): Promise<LearningRecord[]> {
  const db = await database();
  try {
    return await db.getAll('learning');
  } finally {
    db.close();
  }
}

export function updateRecord(
  id: string,
  change: (current: LearningRecord) => LearningRecord,
  version = 1,
) {
  return transact(async (tx) => {
    const store = tx.objectStore('learning');
    const current: LearningRecord = (await store.get(id)) ?? emptyRecord(id, version);
    const reset = await tx.objectStore('preferences').get('resetAt');
    const updatedAt = new Date(
      Math.max(Date.now(), reset ? Date.parse(reset) + 1 : 0),
    ).toISOString();
    const next = recordSchema.parse({ ...change(current), updatedAt });
    if (next.lessonId !== id) throw new Error('Cannot change lesson identity');
    await store.put(next);
    return next;
  });
}

async function readLocal(tx: Tx): Promise<Backup> {
  const prefs = tx.objectStore('preferences');
  return {
    version: 2,
    records: await tx.objectStore('learning').getAll(),
    reviewIntervals: (await prefs.get('reviewIntervals')) ?? defaultIntervals,
    intervalsUpdatedAt: (await prefs.get('intervalsUpdatedAt')) ?? epoch,
    resetAt: (await prefs.get('resetAt')) ?? epoch,
  };
}
export async function exportBackup() {
  return JSON.stringify(await transact(readLocal, false), null, 2);
}
export async function importBackup(json: string) {
  const incoming = parseBackup(json);
  return transact(async (tx) => {
    const store = tx.objectStore('learning');
    const prefs = tx.objectStore('preferences');
    const now = new Date().toISOString();
    const reset = await prefs.get('resetAt');
    for (const record of incoming.records) {
      const existing = await store.get(record.lessonId);
      if (existing || (reset && record.updatedAt <= reset)) record.updatedAt = now;
      if (existing?.notes) record.notes = mergeNotes('', record.notes, existing.notes);
      await store.put(record);
    }
    if (JSON.parse(json).reviewIntervals) {
      await prefs.put(incoming.reviewIntervals, 'reviewIntervals');
      await prefs.put(now, 'intervalsUpdatedAt');
    }
  });
}
export async function resetLearning(synced = false) {
  return transact(async (tx) => {
    await tx.objectStore('learning').clear();
    const prefs = tx.objectStore('preferences');
    await prefs.clear();
    if (synced) await prefs.put(new Date().toISOString(), 'resetAt');
  });
}

export async function getIntervals(): Promise<number[]> {
  const db = await database();
  try {
    return (await db.get('preferences', 'reviewIntervals')) ?? defaultIntervals;
  } finally {
    db.close();
  }
}
export async function setIntervals(intervals: number[]) {
  const values = intervalSchema.parse(intervals);
  return transact(async (tx) => {
    const prefs = tx.objectStore('preferences');
    await prefs.put(values, 'reviewIntervals');
    await prefs.put(new Date().toISOString(), 'intervalsUpdatedAt');
  });
}

// No network operations inside IndexedDB transactions. Changes made while
// a PUT is in flight remain in the live stores, separate from the sync base.
export async function reconcile(remote: Snapshot) {
  const result = await transact(async (tx) => {
    const prefs = tx.objectStore('preferences');
    const local = await readLocal(tx);
    const previous: Snapshot | undefined = await prefs.get('baseline');
    if (previous && previous.revision > remote.revision)
      throw new Error('Outdated remote snapshot');
    const merged = mergeBackups(local, remote.backup, previous?.backup);
    const changed = JSON.stringify(merged) !== JSON.stringify(local);
    if (changed) {
      const store = tx.objectStore('learning');
      await store.clear();
      for (const r of merged.records) await store.put(r);
      await prefs.put(merged.reviewIntervals, 'reviewIntervals');
      await prefs.put(merged.intervalsUpdatedAt, 'intervalsUpdatedAt');
      await prefs.put(merged.resetAt, 'resetAt');
    }
    const pending = JSON.stringify(merged) !== JSON.stringify(remote.backup);
    await prefs.put(remote, 'baseline');
    await prefs.put(pending, 'pending');
    return { changed, pending, backup: merged };
  }, false);
  if (result.changed) window.dispatchEvent(new Event('learning-change'));
  return result;
}

export function acknowledge(saved: Snapshot) {
  return transact(async (tx) => {
    const prefs = tx.objectStore('preferences');
    const base: Snapshot | undefined = await prefs.get('baseline');
    if (!base || base.revision !== saved.revision - 1) return true;
    await prefs.put(saved, 'baseline');
    const pending = JSON.stringify(await readLocal(tx)) !== JSON.stringify(saved.backup);
    await prefs.put(pending, 'pending');
    return pending;
  }, false);
}

export function schedule(record: LearningRecord, recalled: boolean, intervals = defaultIntervals) {
  // Repeating a quiz before it is due is practice, not another spaced recall.
  if (recalled && record.nextReviewAt && Date.parse(record.nextReviewAt) > Date.now())
    return record;
  const reviewIndex = recalled ? Math.min(record.nextReviewAt ? record.reviewIndex + 1 : 0, 4) : 0;
  const nextReviewAt = new Date(Date.now() + intervals[reviewIndex] * 86400000).toISOString();
  return { ...record, reviewIndex, nextReviewAt };
}

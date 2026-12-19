import { openDB } from 'idb';
import { z } from 'zod';

const recordSchema = z.object({
  lessonId: z.string(),
  status: z.enum(['not_started', 'in_progress', 'completed']),
  lastVisitedAt: z.string(),
  quizAttempts: z.number().int().nonnegative(),
  bestScore: z.number().min(0).max(100),
  labStatus: z.enum(['pending', 'passed']),
  confidence: z.number().int().min(0).max(5),
  notes: z.string(),
  bookmarks: z.boolean(),
  nextReviewAt: z.string().nullable(),
  reviewIndex: z.number().int().min(0).max(4),
  contentVersion: z.number().int().positive()
});
export type LearningRecord = z.infer<typeof recordSchema>;
const backupSchema = z.object({ version: z.literal(1), records: z.array(recordSchema) });
const database = () => openDB('not-just-a-wrapper', 1, {
  upgrade(db) { db.createObjectStore('learning', { keyPath: 'lessonId' }); }
});
export const emptyRecord = (lessonId: string, version = 1): LearningRecord => ({
  lessonId, status: 'not_started', lastVisitedAt: new Date().toISOString(), quizAttempts: 0,
  bestScore: 0, labStatus: 'pending', confidence: 0, notes: '', bookmarks: false,
  nextReviewAt: null, reviewIndex: 0, contentVersion: version
});
export async function records(): Promise<LearningRecord[]> {
  const db = await database();
  try { return await db.getAll('learning'); } finally { db.close(); }
}
export async function updateRecord(id: string, change: (current: LearningRecord) => LearningRecord, version = 1) {
  const db = await database();
  try {
    const tx = db.transaction('learning', 'readwrite');
    const current = await tx.store.get(id) ?? emptyRecord(id, version);
    const next = recordSchema.parse(change(current));
    await tx.store.put(next);
    await tx.done;
    window.dispatchEvent(new Event('learning-change'));
    return next;
  } finally { db.close(); }
}
export async function exportBackup() { return JSON.stringify({ version: 1, records: await records() }, null, 2); }
export async function importBackup(json: string) {
  const backup = backupSchema.parse(JSON.parse(json));
  if (new Set(backup.records.map(record => record.lessonId)).size !== backup.records.length) throw new Error('Duplicate lesson records');
  const db = await database();
  try {
    const tx = db.transaction('learning', 'readwrite');
    for (const record of backup.records) await tx.store.put(record);
    await tx.done;
    window.dispatchEvent(new Event('learning-change'));
  } finally { db.close(); }
}
export async function resetLearning() {
  const db = await database();
  try { await db.clear('learning'); window.dispatchEvent(new Event('learning-change')); } finally { db.close(); }
}
export function schedule(record: LearningRecord, recalled: boolean) {
  const intervals = [1, 3, 7, 14, 30];
  const reviewIndex = recalled ? Math.min(record.nextReviewAt ? record.reviewIndex + 1 : 0, 4) : 0;
  const nextReviewAt = new Date(Date.now() + intervals[reviewIndex] * 86400000).toISOString();
  return { ...record, reviewIndex, nextReviewAt };
}

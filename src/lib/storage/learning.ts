import { openDB } from 'idb';
import { z } from 'zod';
import manifest from '../../data/curriculum.json' with { type: 'json' };
const coreIds = new Set(manifest.flatMap((module) => module.lessons.map((lesson) => lesson.id)));

const recordSchema = z.object({
  lessonId: z.string().refine((id) => coreIds.has(id), 'Unknown core lesson ID'),
  status: z.enum(['not_started', 'in_progress', 'completed']),
  lastVisitedAt: z.iso.datetime(),
  quizAttempts: z.number().int().nonnegative(),
  bestScore: z.number().min(0).max(100),
  labStatus: z.enum(['pending', 'passed']),
  confidence: z.number().int().min(0).max(5),
  notes: z.string(),
  bookmarks: z.boolean(),
  nextReviewAt: z.iso.datetime().nullable(),
  reviewIndex: z.number().int().min(0).max(4),
  contentVersion: z.number().int().positive(),
});
export type LearningRecord = z.infer<typeof recordSchema>;
const intervalSchema = z
  .array(z.number().int().min(1).max(365))
  .length(5)
  .refine(
    (days) => days.every((day, index) => index === 0 || day > days[index - 1]),
    'Intervals must increase',
  );
const backupSchema = z.object({
  version: z.literal(1),
  records: z.array(recordSchema),
  reviewIntervals: intervalSchema.optional(),
});
const database = () =>
  openDB('not-just-a-wrapper', 2, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) db.createObjectStore('learning', { keyPath: 'lessonId' });
      if (oldVersion < 2) db.createObjectStore('preferences');
    },
  });
export const emptyRecord = (lessonId: string, version = 1): LearningRecord => ({
  lessonId,
  status: 'not_started',
  lastVisitedAt: new Date().toISOString(),
  quizAttempts: 0,
  bestScore: 0,
  labStatus: 'pending',
  confidence: 0,
  notes: '',
  bookmarks: false,
  nextReviewAt: null,
  reviewIndex: 0,
  contentVersion: version,
});
export async function records(): Promise<LearningRecord[]> {
  const db = await database();
  try {
    return await db.getAll('learning');
  } finally {
    db.close();
  }
}
export async function updateRecord(
  id: string,
  change: (current: LearningRecord) => LearningRecord,
  version = 1,
) {
  const db = await database();
  try {
    const tx = db.transaction('learning', 'readwrite');
    const current = (await tx.store.get(id)) ?? emptyRecord(id, version);
    const next = recordSchema.parse(change(current));
    if (next.lessonId !== id) throw new Error('Cannot change lesson identity');
    await tx.store.put(next);
    await tx.done;
    window.dispatchEvent(new Event('learning-change'));
    return next;
  } finally {
    db.close();
  }
}
export async function exportBackup() {
  return JSON.stringify(
    { version: 1, records: await records(), reviewIntervals: await getIntervals() },
    null,
    2,
  );
}
export async function importBackup(json: string) {
  const backup = backupSchema.parse(JSON.parse(json));
  if (new Set(backup.records.map((record) => record.lessonId)).size !== backup.records.length)
    throw new Error('Duplicate lesson records');
  const db = await database();
  try {
    const tx = db.transaction(['learning', 'preferences'], 'readwrite');
    for (const record of backup.records) await tx.objectStore('learning').put(record);
    if (backup.reviewIntervals)
      await tx.objectStore('preferences').put(backup.reviewIntervals, 'reviewIntervals');
    await tx.done;
    window.dispatchEvent(new Event('learning-change'));
  } finally {
    db.close();
  }
}
export async function resetLearning() {
  const db = await database();
  try {
    const tx = db.transaction(['learning', 'preferences'], 'readwrite');
    await tx.objectStore('learning').clear();
    await tx.objectStore('preferences').clear();
    await tx.done;
    window.dispatchEvent(new Event('learning-change'));
  } finally {
    db.close();
  }
}
export const defaultIntervals = [1, 3, 7, 14, 30];
export async function getIntervals(): Promise<number[]> {
  const db = await database();
  try {
    return (await db.get('preferences', 'reviewIntervals')) ?? defaultIntervals;
  } finally {
    db.close();
  }
}
export async function setIntervals(intervals: number[]) {
  intervalSchema.parse(intervals);
  const db = await database();
  try {
    await db.put('preferences', intervals, 'reviewIntervals');
  } finally {
    db.close();
  }
}
export function schedule(record: LearningRecord, recalled: boolean, intervals = defaultIntervals) {
  // Repeating a quiz before it is due is practice, not another spaced recall.
  if (recalled && record.nextReviewAt && Date.parse(record.nextReviewAt) > Date.now())
    return record;
  const reviewIndex = recalled ? Math.min(record.nextReviewAt ? record.reviewIndex + 1 : 0, 4) : 0;
  const nextReviewAt = new Date(Date.now() + intervals[reviewIndex] * 86400000).toISOString();
  return { ...record, reviewIndex, nextReviewAt };
}

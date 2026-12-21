import { z } from 'zod';
import manifest from '../../data/curriculum.json' with { type: 'json' };
const coreIds = new Set(manifest.flatMap((module) => module.lessons.map((lesson) => lesson.id)));

const legacyRecord = z.object({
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
export const recordSchema = legacyRecord
  .extend({
    updatedAt: z.iso.datetime(),
    lastStudiedAt: z.iso.datetime().optional(),
    completedVersion: z.number().int().positive().optional(),
    dismissedVersion: z.number().int().positive().optional(),
  })
  .transform((row) => {
    // IndexedDB preserves undefined properties, but exported and synced JSON omits them.
    // Keep both representations identical when a user undoes a completion.
    if (row.lastStudiedAt === undefined) delete row.lastStudiedAt;
    if (row.completedVersion === undefined) delete row.completedVersion;
    if (row.dismissedVersion === undefined) delete row.dismissedVersion;
    return row;
  });
export type LearningRecord = z.infer<typeof recordSchema>;
// Before version tracking, the last seen version was our only completion evidence.
export function completedVersionOf(row: LearningRecord) {
  return row.status === 'completed' ? (row.completedVersion ?? row.contentVersion) : undefined;
}
export function hasUpdate(row: LearningRecord | undefined, version: number) {
  return (
    !!row &&
    row.status === 'completed' &&
    version > Math.max(completedVersionOf(row)!, row.dismissedVersion ?? 0)
  );
}
export const intervalSchema = z
  .array(z.number().int().min(1).max(365))
  .length(5)
  .refine(
    (days) => days.every((day, index) => index === 0 || day > days[index - 1]),
    'Intervals must increase',
  );
export const defaultIntervals = [1, 3, 7, 14, 30];
export const emptyRecord = (lessonId: string, version = 1): LearningRecord => ({
  lessonId,
  updatedAt: new Date().toISOString(),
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

export const epoch = new Date(0).toISOString();
const unique = (items: LearningRecord[]) =>
  new Set(items.map((r) => r.lessonId)).size === items.length;
export const backupSchema = z.object({
  version: z.literal(2),
  records: z.array(recordSchema).max(coreIds.size).refine(unique),
  reviewIntervals: intervalSchema,
  intervalsUpdatedAt: z.iso.datetime(),
  resetAt: z.iso.datetime().default(epoch),
});
export type Backup = z.infer<typeof backupSchema>;
export const snapshotSchema = z.object({
  revision: z.number().int().nonnegative(),
  backup: backupSchema,
});
export type Snapshot = z.infer<typeof snapshotSchema>;
export const emptyBackup = (): Backup => ({
  version: 2,
  records: [],
  reviewIntervals: defaultIntervals,
  intervalsUpdatedAt: epoch,
  resetAt: epoch,
});
export function parseBackup(text: string): Backup {
  const raw = JSON.parse(text);
  if (raw?.version !== 1) return backupSchema.parse(raw);
  const old = z
    .object({
      version: z.literal(1),
      records: z.array(legacyRecord),
      reviewIntervals: intervalSchema.optional(),
    })
    .parse(raw);
  return backupSchema.parse({
    ...emptyBackup(),
    reviewIntervals: old.reviewIntervals ?? defaultIntervals,
    intervalsUpdatedAt: old.reviewIntervals ? new Date().toISOString() : epoch,
    records: old.records.map((r) => ({ ...r, updatedAt: r.lastVisitedAt })),
  });
}

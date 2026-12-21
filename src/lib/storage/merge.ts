import {
  completedVersionOf,
  defaultIntervals,
  emptyBackup,
  emptyRecord,
  recordSchema,
  epoch,
  type Backup,
  type LearningRecord,
} from './schema.ts';

const latest = (a: string, b: string) => (Date.parse(a) > Date.parse(b) ? a : b);
export function mergeNotes(base: string, local: string, remote: string) {
  if (local === remote || base === remote) return local;
  if (local === base) return remote;
  if (!local || !remote) return local || remote;
  const separator = '\n\n--- Another saved version ---\n\n';
  // Replaying a save after a lost acknowledgement must not append it twice.
  return [...new Set([...remote.split(separator), ...local.split(separator)])].join(separator);
}

function mergeRecord(
  base: LearningRecord | undefined,
  local: LearningRecord,
  remote: LearningRecord,
): LearningRecord {
  const newer = Date.parse(local.updatedAt) > Date.parse(remote.updatedAt) ? local : remote;
  // Compare each field against the last acknowledged snapshot. A visit on one
  // device must not override a deliberate change on the other device.
  function choose<K extends keyof LearningRecord>(key: K, initial: LearningRecord[K]) {
    const original = base ? base[key] : initial;
    if (local[key] === original) return remote[key];
    if (remote[key] === original) return local[key];
    return newer[key];
  }
  const due = choose('nextReviewAt', null);
  const studied = (row: LearningRecord) =>
    row.lastStudiedAt ?? (row.status === 'not_started' ? epoch : row.lastVisitedAt);
  const lastStudiedAt = latest(studied(local), studied(remote));
  const status =
    !base && [local.status, remote.status].includes('completed')
      ? 'completed'
      : choose('status', 'not_started');
  const completedVersion = Math.max(
    completedVersionOf(local) ?? 0,
    completedVersionOf(remote) ?? 0,
  );
  const dismissedVersion = Math.max(local.dismissedVersion ?? 0, remote.dismissedVersion ?? 0);
  return recordSchema.parse({
    ...newer,
    lastStudiedAt: lastStudiedAt === epoch ? undefined : lastStudiedAt,
    lastVisitedAt: latest(local.lastVisitedAt, remote.lastVisitedAt),
    contentVersion: Math.max(local.contentVersion, remote.contentVersion),
    status,
    completedVersion: status === 'completed' ? completedVersion : undefined,
    dismissedVersion: status === 'completed' && dismissedVersion ? dismissedVersion : undefined,
    notes: mergeNotes(base?.notes ?? '', local.notes, remote.notes),
    bookmarks: choose('bookmarks', false),
    confidence: choose('confidence', 0),
    labStatus: choose('labStatus', 'pending'),
    bestScore: Math.max(local.bestScore, remote.bestScore),
    quizAttempts: Math.max(local.quizAttempts, remote.quizAttempts),
    nextReviewAt: due,
    reviewIndex: due === local.nextReviewAt ? local.reviewIndex : remote.reviewIndex,
  });
}

export function mergeBackups(local: Backup, remote: Backup, base = emptyBackup()): Backup {
  const resetAt = latest(local.resetAt, remote.resetAt);
  const valid = (date: string) => resetAt === epoch || Date.parse(date) > Date.parse(resetAt);
  const map = (backup: Backup) =>
    new Map(
      backup.records
        .filter((r) => valid(r.updatedAt))
        .map((r) => {
          // Opening a stale lesson updates lastVisitedAt. It must not bring back
          // unchanged notes, scores or bookmarks after a reset on another device.
          if (backup.resetAt !== resetAt) {
            const old = base.records.find((item) => item.lessonId === r.lessonId);
            if (old) {
              const clean = emptyRecord(r.lessonId, r.contentVersion);
              for (const key of Object.keys(r) as (keyof LearningRecord)[]) {
                if (r[key] !== old[key]) Object.assign(clean, { [key]: r[key] });
              }
              return [
                r.lessonId,
                { ...clean, updatedAt: r.updatedAt, lastVisitedAt: r.lastVisitedAt },
              ] as const;
            }
          }
          return [r.lessonId, r] as const;
        }),
    );
  const current = map(local),
    incoming = map(remote),
    previous = map(base);
  for (const [id, record] of current) {
    const other = incoming.get(id);
    incoming.set(id, other ? mergeRecord(previous.get(id), record, other) : record);
  }
  const prefs =
    Date.parse(local.intervalsUpdatedAt) > Date.parse(remote.intervalsUpdatedAt) ? local : remote;
  return {
    version: 2,
    records: [...incoming.keys()].sort().map((id) => incoming.get(id)!),
    reviewIntervals: valid(prefs.intervalsUpdatedAt) ? prefs.reviewIntervals : defaultIntervals,
    intervalsUpdatedAt: latest(resetAt, prefs.intervalsUpdatedAt),
    resetAt,
  };
}

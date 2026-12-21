import { test } from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {
  emptyRecord,
  records,
  updateRecord,
  schedule,
  exportBackup,
  importBackup,
  resetLearning,
  getIntervals,
  setIntervals,
  reconcile,
  acknowledge,
} from '../src/lib/storage/learning.ts';
import { emptyBackup, hasUpdate, parseBackup } from '../src/lib/storage/schema.ts';
import { mergeBackups } from '../src/lib/storage/merge.ts';
import { deleteDB, openDB } from 'idb';

Object.defineProperty(globalThis, 'window', { value: new EventTarget(), configurable: true });
test('completion and dismissal survive a newer visit or unrelated synced edit', () => {
  const original = { ...emptyRecord('D1.02', 2), status: 'completed' as const };
  assert.equal(hasUpdate(original, 2), false);
  assert.equal(hasUpdate(original, 3), true);
  const base = { ...emptyBackup(), records: [original] };
  const visited = {
    ...original,
    completedVersion: 2,
    contentVersion: 3,
    updatedAt: new Date(Date.now() + 1000).toISOString(),
    bookmarks: true,
  };
  const local = { ...base, records: [visited] };
  const remote = { ...base, records: [{ ...original, dismissedVersion: 3 }] };
  const [dismissed] = mergeBackups(local, remote, base).records;
  assert.equal(dismissed.completedVersion, 2);
  assert.equal(dismissed.bookmarks, true);
  assert.equal(hasUpdate(dismissed, 3), false);
  assert.equal(hasUpdate(dismissed, 4), true);
  const [completed] = mergeBackups(
    local,
    {
      ...base,
      records: [{ ...original, contentVersion: 3, completedVersion: 3 }],
    },
    base,
  ).records;
  assert.equal(completed.completedVersion, 3);
  assert.equal(hasUpdate(completed, 3), false);
  assert.equal(hasUpdate({ ...completed, status: 'in_progress' }, 4), false);
});
test('existing version 2 databases and version 1 backup files retain old notes', async () => {
  await deleteDB('not-just-a-wrapper');
  const old = await openDB('not-just-a-wrapper', 2, {
    upgrade(db) {
      db.createObjectStore('learning', { keyPath: 'lessonId' });
      db.createObjectStore('preferences');
    },
  });
  const record = { ...emptyRecord('D1.01', 1), notes: 'Original', updatedAt: undefined };
  await old.put('learning', record);
  old.close();
  const [migrated] = await records();
  assert.equal(migrated.updatedAt, record.lastVisitedAt);
  assert.deepEqual(parseBackup(JSON.stringify({ version: 1, records: [record] })).records, [
    migrated,
  ]);
  assert.equal(JSON.parse(await exportBackup()).version, 2);
});

test('three-way merge retains independent edits, note conflicts and review preferences', () => {
  const original = { ...emptyRecord('D1.01', 1), notes: 'Original', bookmarks: true };
  const base = { ...emptyBackup(), records: [original] };
  const local = { ...base, records: [{ ...original, bookmarks: false, notes: 'Local' }] };
  const remote = {
    ...base,
    records: [{ ...original, confidence: 4, notes: 'Remote' }, emptyRecord('D1.02', 1)],
    reviewIntervals: [1, 2, 3, 4, 5],
    intervalsUpdatedAt: original.updatedAt,
  };
  const result = mergeBackups(local, remote, base);
  assert.equal(result.records.length, 2);
  assert.equal(result.records[0].bookmarks, false);
  assert.equal(result.records[0].confidence, 4);
  assert.match(result.records[0].notes, /Remote[\s\S]+Local/);
  assert.deepEqual(result.reviewIntervals, remote.reviewIntervals);
  assert.deepEqual(mergeBackups(result, remote, base), result);
  assert.deepEqual(mergeBackups(result, result, result), result);
  const reset = { ...emptyBackup(), resetAt: new Date(Date.now() + 1000).toISOString() };
  assert.deepEqual(mergeBackups(result, reset, base).records, []);
  const reopened = {
    ...base,
    records: [{ ...original, updatedAt: new Date(Date.now() + 2000).toISOString() }],
  };
  assert.equal(mergeBackups(reopened, reset, base).records[0].notes, '');
});

test('a change while a sync is in flight survives the acknowledgement', async () => {
  await resetLearning();
  await updateRecord('D1.01', (r) => ({ ...r, notes: 'First' }));
  const { backup } = await reconcile({ revision: 0, backup: emptyBackup() });
  await updateRecord('D1.01', (r) => ({ ...r, notes: 'Second' }));
  assert.equal(await acknowledge({ revision: 1, backup }), true);
  const next = await reconcile({ revision: 1, backup });
  assert.equal(next.backup.records[0].notes, 'Second');
  assert.equal(next.pending, true);
  assert.equal(await acknowledge({ revision: 2, backup: next.backup }), false);
});
test('local learning data survives connections and validated backup round trips', async () => {
  await resetLearning();
  await updateRecord('D1.01', (current) => ({
    ...current,
    status: 'completed',
    notes: 'Example',
    bookmarks: true,
  }));
  await updateRecord('D1.01', (current) => ({ ...current, bestScore: 100, quizAttempts: 1 }));
  const before = await records();
  assert.equal(before[0].notes, 'Example');
  assert.equal(before[0].bestScore, 100);
  const json = await exportBackup();
  await resetLearning();
  assert.equal((await records()).length, 0);
  await importBackup(json);
  assert.deepEqual(await records(), before);
  await assert.rejects(() => importBackup('{"version":1,"records":[{"lessonId":"bad"}]}'));
  assert.deepEqual(await records(), before);
});
test('review schedule advances and failed recall returns to one day', () => {
  let record = emptyRecord('D1.02');
  record = schedule(record, true);
  assert.equal(record.reviewIndex, 0);
  assert.deepEqual(schedule(record, true), record);
  record = schedule({ ...record, nextReviewAt: new Date(0).toISOString() }, true);
  assert.equal(record.reviewIndex, 1);
  record = schedule(record, false);
  assert.equal(record.reviewIndex, 0);
  assert.ok(Math.abs(Date.parse(record.nextReviewAt!) - Date.now() - 86400000) < 500);
});

test('configurable review intervals persist and validate', async () => {
  await setIntervals([1, 2, 4, 8, 16]);
  assert.deepEqual(await getIntervals(), [1, 2, 4, 8, 16]);
  await assert.rejects(() => setIntervals([1, 1, 4, 8, 16]));
  assert.deepEqual(await getIntervals(), [1, 2, 4, 8, 16]);
  const json = await exportBackup();
  await resetLearning();
  assert.deepEqual(await getIntervals(), [1, 3, 7, 14, 30]);
  await importBackup(json);
  assert.deepEqual(await getIntervals(), [1, 2, 4, 8, 16]);
});

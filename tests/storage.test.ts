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
} from '../src/lib/storage/learning.ts';

Object.defineProperty(globalThis, 'window', { value: new EventTarget(), configurable: true });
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

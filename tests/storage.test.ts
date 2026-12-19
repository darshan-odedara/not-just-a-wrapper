import { test } from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import { emptyRecord, records, updateRecord, schedule, exportBackup, importBackup, resetLearning } from '../src/lib/storage/learning.ts';

Object.defineProperty(globalThis,'window',{value:new EventTarget(),configurable:true});
test('local learning data survives connections and validated backup round trips',async()=>{
  await resetLearning();
  await updateRecord('D1.01', current=>({...current,status:'completed',notes:'Example',bookmarks:true}));
  await updateRecord('D1.01', current=>({...current,bestScore:100,quizAttempts:1}));
  const before=await records();
  assert.equal(before[0].notes,'Example');
  assert.equal(before[0].bestScore,100);
  const json=await exportBackup();
  await resetLearning();
  assert.equal((await records()).length,0);
  await importBackup(json);
  assert.deepEqual(await records(),before);
  await assert.rejects(()=>importBackup('{"version":1,"records":[{"lessonId":"bad"}]}'));
  assert.deepEqual(await records(),before);
});
test('review schedule advances and failed recall returns to one day',()=>{
  let record=emptyRecord('D1.02');
  record=schedule(record,true);
  assert.equal(record.reviewIndex,0);
  record=schedule(record,true);
  assert.equal(record.reviewIndex,1);
  record=schedule(record,false);
  assert.equal(record.reviewIndex,0);
  assert.ok(Math.abs(Date.parse(record.nextReviewAt!)-Date.now()-86400000)<500);
});

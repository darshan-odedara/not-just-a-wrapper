import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankResults, type SearchEntry } from '../src/lib/search.ts';

const entry = (id: string, title: string, module: string, body = ''): SearchEntry => ({
  id,
  displayId: (id.startsWith('D9') ? 'M09.' : 'M07.') + id.split('.')[1],
  title,
  domain: 'M' + id.slice(1, 2).padStart(2, '0'),
  module,
  url: '/' + id,
  terms: '',
  body,
});
const index = [
  entry('D9.01', 'Durable workflows and storage', 'Agent Memory', 'Store state in durable storage.'),
  entry('D4.05', 'RAG evaluation and operations', 'RAG & Knowledge Engineering'),
  entry('D4.01', 'Retrieval architecture', 'RAG & Knowledge Engineering', 'A RAG system retrieves.'),
];

test('terms match at word starts, so "rag" skips "storage"', () => {
  const ids = rankResults(index, 'rag').map((r) => r.id);
  assert.deepEqual(ids, ['D4.05', 'D4.01']);
});

test('title matches outrank body and module matches', () => {
  assert.equal(rankResults(index, 'rag')[0].title, 'RAG evaluation and operations');
});

test('lesson ids are searchable and an empty query returns nothing', () => {
  assert.equal(rankResults(index, 'd4.01')[0].id, 'D4.01');
  assert.equal(rankResults(index, 'm07.01')[0].id, 'D4.01');
  assert.deepEqual(rankResults(index, '   '), []);
});

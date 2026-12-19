import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { orderOptions } from '../src/lib/quiz.ts';

test('shuffle varies answer positions and preserves all authored answers', () => {
  const root = 'src/content/curriculum';
  const patterns = new Set<string>();
  for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) =>
    f.endsWith('.mdx'),
  )) {
    const source = readFileSync(root + '/' + file, 'utf8');
    const quiz: Parameters<typeof orderOptions>[0][] = JSON.parse(
      source.match(/^quiz: (.+)$/m)![1],
    );
    const ordered = quiz.map(orderOptions);
    patterns.add(ordered.map((q) => q.answer).join());
    ordered.forEach((q, i) => {
      assert.deepEqual(q, orderOptions(quiz[i]));
      assert.equal(q.options[q.answer], quiz[i].options[quiz[i].answer]);
      assert.deepEqual([...q.options].sort(), [...quiz[i].options].sort());
    });
  }
  assert.ok(patterns.size >= 15);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as providers from '../src/lib/lab-info/providers-context.ts';
import * as agents from '../src/lib/lab-info/tools-agents.ts';
import * as harness from '../src/lib/lab-info/memory-harness.ts';
import * as services from '../src/lib/lab-info/infrastructure-evaluation.ts';
import * as safety from '../src/lib/lab-info/safety-design.ts';

const models = { ...providers, ...agents, ...harness, ...services, ...safety };
const assignments = JSON.parse(readFileSync('src/data/lesson-labs.json', 'utf8'));

test('each migrated lesson has its own visual and instructions', () => {
  assert.equal(Object.keys(assignments).length, 45);
  assert.equal(Object.keys(models).length, 45);
  assert.deepEqual(Object.values(assignments).sort(), Object.keys(models).sort());
  for (const [id, model] of Object.entries(models)) {
    assert.ok(
      model.title && model.summary && model.howToUse.length >= 2 && model.whatToNotice.length >= 2,
      id,
    );
    assert.match(
      readFileSync('src/components/labs/' + id + '.tsx', 'utf8'),
      /<(Plot|Ledger|Path|Tiles)\b/,
    );
  }
});

test('all scenario controls change reachable states and yield finite measurements', () => {
  for (const [id, model] of Object.entries(models)) {
    if (!('axes' in model)) continue;
    const { axes, run } = model;
    for (const [i, [, initial, min, max, step = 1]] of axes.entries()) {
      const results = new Set<string>();
      assert.ok(initial >= min && initial <= max && (initial - min) % step === 0, id);
      for (let n = min; n <= max; n += step) {
        const result = run(i === 0 ? n : axes[0][1], i === 1 ? n : axes[1][1]);
        assert.ok(
          Number.isFinite(result[0][1]) && Number.isFinite(result[1][1]) && result[2].length,
          id,
        );
        results.add(JSON.stringify(result));
      }
      assert.ok(results.size > 1, id);
    }
  }
  for (const [id, model] of Object.entries(models)) {
    if (!('controls' in model)) continue;
    const { run } = model;
    for (const first of [false, true]) {
      for (const second of [false, true]) {
        const steps = run(first, second);
        assert.ok(steps.length >= 3 && steps.every((s) => s.trim()), id);
        assert.deepEqual(run(first, second), steps);
      }
    }
    assert.ok(
      [false, true].some((v) => run(false, v).join() !== run(true, v).join()),
      id,
    );
    assert.ok(
      [false, true].some((v) => run(v, false).join() !== run(v, true).join()),
      id,
    );
  }
});
test('worked examples reproduce timing, quotas, paired effects and rollback decisions', () => {
  assert.equal(models.gateway.run(90, 1500)[0][1], 60);
  assert.match(models.gateway.run(90, 1500)[2], /both limits/);
  assert.equal(models.mix.run(50, 60)[0][1], 77.5);
  assert.equal(models.paired.run(14, 6)[1][1], 8.67);
  assert.match(models.epoch.run(30, 28)[2], /Expired/);
  assert.match(models.epoch.run(30, 29)[2], /epoch 7/);
  assert.equal(models.join.run(700, 1000)[1][1], 950);
  assert.equal(models.gateway.run(55, 3000)[0][1], 30);
  assert.equal(models.mix.run(50, 60)[1][1], 88);
  assert.equal(models.burn.run(10000, 250)[1][1], 25);
  assert.equal(models.paired.run(14, 6)[0][1], 8);
  assert.match(models.rollback.run(true, false).at(-1)!, /fails/);
  assert.match(models.redelivery.run(false, false).at(-1)!, /Quarantine/);
});

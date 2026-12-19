import { test } from 'node:test';
import assert from 'node:assert/strict';
import { experiments } from '../src/components/visualizations/experiments.ts';
import { traces } from '../src/components/visualizations/traces.ts';

test('all scenario controls change reachable states and yield finite measurements', () => {
  assert.equal(new Set([...Object.keys(experiments), ...Object.keys(traces)]).size, 45);
  for (const [id, { axes, run }] of Object.entries(experiments)) {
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
  for (const [id, [, , , run]] of Object.entries(traces)) {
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
  assert.equal(experiments['D4.03'].run(700, 1000)[1][1], 950);
  assert.equal(experiments['D7.04'].run(55, 3000)[0][1], 30);
  assert.equal(experiments['D8.10'].run(50, 60)[1][1], 88);
  assert.equal(experiments['D7.09'].run(10000, 250)[1][1], 25);
  assert.equal(experiments['M12.X01'].run(14, 6)[0][1], 8);
  assert.match(traces['D7.10'][3](true, false).at(-1)!, /fails/);
  assert.match(traces['D7.02'][3](false, false).at(-1)!, /Quarantine/);
});

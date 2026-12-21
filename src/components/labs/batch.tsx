import { useState } from 'react';
import { Actions, LabFrame, Slider, Stats, Status, Toggle } from './ui';

const jobs = [3, 5, 2, 4, 2, 3];

export default function BatchLab() {
  const [capacity, setCapacity] = useState(2),
    [continuous, setContinuous] = useState(true),
    [elapsed, setElapsed] = useState(0);
  const queue = jobs.map((tokens, id) => ({ id, tokens })),
    active: typeof queue = [],
    done: number[] = [];
  let generated = 0;
  for (let tick = 0; tick < elapsed; tick++) {
    if (continuous || !active.length)
      while (active.length < capacity && queue.length) active.push(queue.shift()!);
    for (const job of active) {
      job.tokens--;
      generated++;
    }
    for (let i = active.length - 1; i >= 0; i--)
      if (active[i].tokens === 0) done.push(active.splice(i, 1)[0].id);
  }
  return (
    <LabFrame
      id="batch"
      title="Batch scheduler"
      label="Interactive lab with a synthetic fixture"
      intro="Six synthetic sequences require 3, 5, 2, 4, 2 and 3 tokens. A tick emits one token per active sequence."
    >
      <Slider
        label="Maximum active sequences"
        min={1}
        max={4}
        value={capacity}
        onChange={(value) => {
          setCapacity(value);
          setElapsed(0);
        }}
      />
      <Toggle
        label="Continuous batching"
        checked={continuous}
        onChange={(on) => {
          setContinuous(on);
          setElapsed(0);
        }}
      />
      <Stats
        items={[
          ['Queued', queue.length],
          ['Active', active.length],
          ['Completed', done.length],
        ]}
      />
      <Status className="mono">
        Tick {elapsed}: {generated} tokens emitted
        {elapsed > 0 ? ', ' + (generated / elapsed).toFixed(2) + ' tokens per tick' : ''}
      </Status>
      <Actions>
        <button
          className="button primary"
          disabled={done.length === jobs.length}
          onClick={() => setElapsed((e) => e + 1)}
        >
          Step iteration
        </button>
        <button className="button" onClick={() => setElapsed(0)}>
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

import { useState } from 'react';

function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  change,
}: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  change: (value: number) => void;
}) {
  return (
    <label className="block mt-4">
      {label}: <span className="mono">{value}</span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => change(Number(event.target.value))}
      />
    </label>
  );
}
export function InferenceLab({ kind }: { kind: string }) {
  const [length, setLength] = useState(4096),
    [batch, setBatch] = useState(4),
    [heads, setHeads] = useState(8),
    [precision, setPrecision] = useState(2);
  const [events, setEvents] = useState(0),
    [disconnect, setDisconnect] = useState(false),
    [cancel, setCancel] = useState(false);
  const [name, setName] = useState('add'),
    [args, setArgs] = useState('{"a": 3, "b": 5}'),
    [result, setResult] = useState('');
  const cache = (2 * 32 * length * heads * 128 * precision * batch) / 1024 ** 3;
  const timeline = ['request accepted', 'delta: Hel', 'delta: lo', 'completed'];
  function validate() {
    try {
      if (name !== 'add') throw new Error('Unknown tool');
      const parsed = JSON.parse(args);
      if (
        parsed === null ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        Object.keys(parsed).length !== 2 ||
        !Number.isSafeInteger(parsed.a) ||
        !Number.isSafeInteger(parsed.b)
      )
        throw new Error('Expected exactly two safe integer fields: a and b');
      if (!Number.isSafeInteger(parsed.a + parsed.b))
        throw new Error('Result exceeds safe integer range');
      setResult(JSON.stringify({ sum: parsed.a + parsed.b }));
    } catch (error) {
      setResult('Rejected: ' + (error instanceof Error ? error.message : String(error)));
    }
  }
  const status = cancel
    ? 'cancelled'
    : disconnect && events >= 2
      ? 'interrupted'
      : events === 4
        ? 'completed'
        : 'streaming';
  const jobs = [3, 5, 2, 4, 2, 3];
  const [capacity, setCapacity] = useState(2),
    [continuous, setContinuous] = useState(true);
  const [elapsed, setElapsed] = useState(0);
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
    <section className="figure">
      <div className="eyebrow">Interactive lab with a synthetic fixture</div>
      {kind === 'kv' ? (
        <>
          <h2 className="section-title mt-2">KV cache memory estimator</h2>
          <p className="muted">
            Fixed architecture: 32 layers, 128 dimensions per head. Excludes weights, activations
            and allocation overhead.
          </p>
          <Slider
            label="Tokens per sequence"
            value={length}
            min={1024}
            max={32768}
            step={1024}
            change={setLength}
          />
          <Slider label="Active sequences" value={batch} min={1} max={32} change={setBatch} />
          <Slider label="KV heads" value={heads} min={2} max={32} step={2} change={setHeads} />
          <Slider
            label="Bytes per element"
            value={precision}
            min={1}
            max={4}
            change={setPrecision}
          />
          <div className="card mt-4">
            <div className="eyebrow">Estimated cache footprint</div>
            <strong className="text-3xl mono">{cache.toFixed(2)} GiB</strong>
            <div className="progress-track mt-3">
              <span style={{ width: Math.min((cache / 24) * 100, 100) + '%' }} />
            </div>
            <p>
              {cache > 24
                ? 'Exceeds hypothetical 24 GiB budget'
                : 'Within hypothetical 24 GiB cache-only budget'}
            </p>
          </div>
        </>
      ) : kind === 'schema' ? (
        <>
          <h2 className="section-title mt-2">Tool boundary validator</h2>
          <p className="muted">
            Registry contains one pure function: add(a: integer, b: integer). Change the tool name
            or arguments to see host validation.
          </p>
          <label className="block mt-3">
            Tool name
            <input
              className="field mt-1"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setResult('');
              }}
            />
          </label>
          <label className="block mt-3">
            Arguments JSON
            <textarea
              className="field mono mt-1"
              value={args}
              rows={3}
              onChange={(e) => {
                setArgs(e.target.value);
                setResult('');
              }}
            />
          </label>
          <button className="button primary mt-3" onClick={validate}>
            Validate and execute
          </button>
          <pre role="status" className="mt-3 whitespace-pre-wrap bg-[var(--color-accent-tint)] rounded p-3">
            {result || 'Waiting for proposal'}
          </pre>
        </>
      ) : kind === 'batch' ? (
        <>
          <h2 className="section-title mt-2">Batch scheduler</h2>
          <p className="muted">
            Six synthetic sequences require 3, 5, 2, 4, 2 and 3 tokens. A tick emits one token per
            active sequence.
          </p>
          <Slider
            label="Maximum active sequences"
            min={1}
            max={4}
            value={capacity}
            change={(value) => {
              setCapacity(value);
              setElapsed(0);
            }}
          />
          <label className="flex gap-2 mt-2">
            <input
              type="checkbox"
              checked={continuous}
              onChange={(e) => {
                setContinuous(e.target.checked);
                setElapsed(0);
              }}
            />
            Continuous batching
          </label>
          <div className="grid grid-cols-3 gap-2 mt-4">
            {[
              ['Queued', queue.length],
              ['Active', active.length],
              ['Completed', done.length],
            ].map(([label, count]) => (
              <div className="card !p-3" key={label}>
                <p>{label}</p>
                <strong className="text-xl mono">{count}</strong>
              </div>
            ))}
          </div>
          <p className="mono mt-3" role="status">
            Tick {elapsed} · {generated} tokens emitted{' '}
            {elapsed > 0 ? '· ' + (generated / elapsed).toFixed(2) + ' tokens/tick' : ''}
          </p>
          <div className="flex gap-2 mt-3">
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
          </div>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">Streaming event inspector</h2>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={disconnect}
              onChange={(e) => {
                setDisconnect(e.target.checked);
                setEvents(0);
                setCancel(false);
              }}
            />
            Disconnect after first delta
          </label>
          <ol className="grid gap-2 mt-3">
            {timeline.map((item, i) => (
              <li
                className={
                  'p-3 rounded border border-[var(--color-rule)] mono ' +
                  (i < events ? 'bg-[var(--color-accent-tint)]' : 'muted')
                }
                key={item}
              >
                {i + 1} · {item} {i < events ? '✓' : ''}
              </li>
            ))}
          </ol>
          <p className="mt-3">
            Provisional text:{' '}
            <strong className="mono">{events >= 3 ? 'Hello' : events >= 2 ? 'Hel' : '—'}</strong>
          </p>
          <p role="status" className="mt-2 mono">
            State: {events === 0 && !cancel ? 'pending' : status}
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              className="button primary"
              disabled={cancel || status === 'interrupted' || status === 'completed'}
              onClick={() => setEvents((e) => Math.min(4, e + 1))}
            >
              Next event
            </button>
            <button
              className="button"
              disabled={cancel || status === 'interrupted' || status === 'completed'}
              onClick={() => setCancel(true)}
            >
              Cancel work
            </button>
            <button
              className="button"
              onClick={() => {
                setEvents(0);
                setCancel(false);
              }}
            >
              Reset
            </button>
          </div>
        </>
      )}
    </section>
  );
}

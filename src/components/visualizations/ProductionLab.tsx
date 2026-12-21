import { useState } from 'react';
function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  change,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  change: (n: number) => void;
}) {
  return (
    <label className="block mt-3">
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
export default function ProductionLab({ kind }: { kind: string }) {
  const [arrival, setArrival] = useState(6),
    [workers, setWorkers] = useState(3),
    [service, setService] = useState(2),
    [outage, setOutage] = useState(false),
    [tick, setTick] = useState(0);
  const [prob, setProb] = useState(0.8),
    [attempts, setAttempts] = useState(3),
    [n, setN] = useState(100);
  const [position, setPosition] = useState(false),
    [grade, setGrade] = useState<string | null>(null),
    [input, setInput] = useState(1000),
    [output, setOutput] = useState(400),
    [success, setSuccess] = useState(75);
  const [queue, setQueue] = useState(150),
    [model, setModel] = useState(900),
    [tool, setTool] = useState(400),
    [parallel, setParallel] = useState(false);
  const [candidate, setCandidate] = useState(88),
    [baseline, setBaseline] = useState(85),
    [severe, setSevere] = useState(false);
  const capacity = (outage ? Math.max(0, workers - 1) : workers) / service;
  const backlog = Math.max(0, (arrival - capacity) * tick);
  const stderr = Math.sqrt((prob * (1 - prob)) / n),
    center = (prob + 1.96 ** 2 / (2 * n)) / (1 + 1.96 ** 2 / n),
    radius = (1.96 * Math.sqrt(stderr ** 2 + 1.96 ** 2 / (4 * n * n))) / (1 + 1.96 ** 2 / n);
  const cost = (input * 2) / 1e6 + (output * 8) / 1e6;
  const pass = candidate >= baseline && !severe;
  return (
    <section className="figure">
      <div className="eyebrow">Interactive lab with a synthetic workload</div>
      {kind === 'infra' ? (
        <>
          <h2 className="section-title mt-2">Queue and worker capacity</h2>
          <p className="muted">
            Fluid approximation: steady arrivals, deterministic mean service time and one active job
            per worker. No workload variance.
          </p>
          <Slider
            label="Arrivals per second"
            min={1}
            max={20}
            value={arrival}
            change={(v) => {
              setArrival(v);
              setTick(0);
            }}
          />
          <Slider
            label="Workers"
            min={1}
            max={16}
            value={workers}
            change={(v) => {
              setWorkers(v);
              setTick(0);
            }}
          />
          <Slider
            label="Service seconds per job"
            min={1}
            max={8}
            value={service}
            change={(v) => {
              setService(v);
              setTick(0);
            }}
          />
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={outage}
              onChange={(e) => {
                setOutage(e.target.checked);
                setTick(0);
              }}
            />
            One worker unavailable
          </label>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="card !p-3">
              <p>Capacity</p>
              <strong className="mono">{capacity.toFixed(2)} jobs/s</strong>
            </div>
            <div className="card !p-3">
              <p>Queue backlog</p>
              <strong className="mono">{backlog.toFixed(1)} jobs</strong>
            </div>
          </div>
          <p className="mono mt-3">Simulated elapsed: {tick} s</p>
          <button className="button primary mt-3" onClick={() => setTick((t) => t + 1)}>
            Advance 1 second
          </button>
          <button className="button ml-2" onClick={() => setTick(0)}>
            Reset
          </button>
        </>
      ) : kind === 'stats' ? (
        <>
          <h2 className="section-title mt-2">Trial probability and uncertainty</h2>
          <Slider
            label="Per-trial success probability"
            value={prob}
            min={0.05}
            max={0.95}
            step={0.05}
            change={setProb}
          />
          <Slider
            label="Independent attempts (k)"
            value={attempts}
            min={1}
            max={10}
            change={setAttempts}
          />
          <Slider label="Sample size" value={n} min={20} max={500} step={20} change={setN} />
          <div className="grid gap-3 mt-3">
            <div className="card !p-3">
              <p>Pass@k (≥1)</p>
              <strong className="mono">{((1 - (1 - prob) ** attempts) * 100).toFixed(1)}%</strong>
            </div>
            <div className="card !p-3">
              <p>Pass^k (all)</p>
              <strong className="mono">{(prob ** attempts * 100).toFixed(1)}%</strong>
            </div>
            <div className="card !p-3">
              <p>Approximate Wilson 95% interval for observed rate</p>
              <strong className="mono">
                {(100 * Math.max(0, center - radius)).toFixed(1)}%–
                {(100 * Math.min(1, center + radius)).toFixed(1)}%
              </strong>
            </div>
          </div>
        </>
      ) : kind === 'judge' ? (
        <>
          <h2 className="section-title mt-2">Blind pairwise grade</h2>
          <p className="muted">
            Task: report the supported return window. Source: standard returns within 30 days.
          </p>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {(position ? ['B', 'A'] : ['A', 'B']).map((letter, i) => (
              <div className="card !p-3" key={letter}>
                <p>Position {i + 1}</p>
                <p>
                  {letter === 'A'
                    ? 'Standard products may be returned within 30 days.'
                    : 'All products may be returned anytime.'}
                </p>
                <label className="block mt-2">
                  <input
                    type="radio"
                    name="grade"
                    checked={grade === letter}
                    onChange={() => setGrade(letter)}
                  />{' '}
                  Prefer this answer
                </label>
              </div>
            ))}
          </div>
          <button
            className="button mt-3"
            onClick={() => {
              setPosition((p) => !p);
              setGrade(null);
            }}
          >
            Swap order
          </button>
          <p role="status" className="mt-3">
            {grade === null
              ? 'Choose an answer to see feedback.'
              : grade === 'A'
                ? 'Supported answer chosen'
                : 'Unsupported claim chosen'}
          </p>
        </>
      ) : kind === 'trace' ? (
        <>
          <h2 className="section-title mt-2">Trace waterfall</h2>
          <Slider
            label="Queue duration (ms)"
            value={queue}
            min={0}
            max={1000}
            step={50}
            change={setQueue}
          />
          <Slider
            label="Model duration (ms)"
            value={model}
            min={100}
            max={2000}
            step={100}
            change={setModel}
          />
          <Slider
            label="Tool duration (ms)"
            value={tool}
            min={0}
            max={1000}
            step={50}
            change={setTool}
          />
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={parallel}
              onChange={(e) => setParallel(e.target.checked)}
            />
            Model and tool spans overlap
          </label>
          <div className="space-y-3 mt-4">
            {[
              ['Queue', 0, queue],
              ['Model', queue, model],
              ['Tool', parallel ? queue : queue + model, tool],
            ].map(([name, start, duration]) => (
              <div key={String(name)} className="grid grid-cols-[60px_1fr] gap-2">
                <span>{name}</span>
                <div className="progress-track !h-5 relative">
                  <span
                    style={{
                      marginLeft: (100 * Number(start)) / (queue + model + tool + 1) + '%',
                      width: (100 * Number(duration)) / (queue + model + tool + 1) + '%',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mono mt-3">
            Critical path: {queue + (parallel ? Math.max(model, tool) : model + tool)} ms
          </p>
        </>
      ) : kind === 'cost' ? (
        <>
          <h2 className="section-title mt-2">Token cost calculator</h2>
          <p className="muted">
            Synthetic rates: USD 2 per million input tokens and USD 8 per million output tokens.
          </p>
          <Slider
            label="Input tokens"
            value={input}
            min={100}
            max={10000}
            step={100}
            change={setInput}
          />
          <Slider
            label="Output tokens"
            value={output}
            min={100}
            max={3000}
            step={100}
            change={setOutput}
          />
          <Slider
            label="Successful attempts per 100"
            value={success}
            min={1}
            max={100}
            change={setSuccess}
          />
          <div className="card mt-4">
            <p>
              Per call: <strong className="mono">USD {cost.toFixed(5)}</strong>
            </p>
            <p>
              Per successful outcome:{' '}
              <strong className="mono">USD {((100 * cost) / success).toFixed(5)}</strong>
            </p>
          </div>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">Release regression gate</h2>
          <p className="muted">
            Illustrative gate requires no aggregate regression and no severe policy failure. Real
            gates also require uncertainty and operational limits.
          </p>
          <Slider
            label="Baseline successes per 100"
            value={baseline}
            min={0}
            max={100}
            change={setBaseline}
          />
          <Slider
            label="Candidate successes per 100"
            value={candidate}
            min={0}
            max={100}
            change={setCandidate}
          />
          <label className="flex gap-2 mt-3">
            <input type="checkbox" checked={severe} onChange={(e) => setSevere(e.target.checked)} />
            Severe policy regression detected
          </label>
          <div className="card mt-3">
            <p className="mono">Delta: {candidate - baseline} percentage points</p>
            <p role="status" className="font-bold">
              {pass ? 'Eligible for next review' : 'Block release'}
            </p>
          </div>
        </>
      )}
    </section>
  );
}

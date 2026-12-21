import { useEffect, useState } from 'react';
const families = [
  {
    name: 'Base',
    input: 'Token sequence',
    output: 'Next-token distribution',
    training: 'Pretraining',
    task: 'Language continuation',
  },
  {
    name: 'Instruction',
    input: 'Role-formatted messages',
    output: 'Generated response',
    training: 'Pretraining + instruction adaptation',
    task: 'Structured extraction',
  },
  {
    name: 'Reasoning',
    input: 'Task and configuration',
    output: 'Observable response and usage',
    training: 'Pretraining + task-specific post-training',
    task: 'Complex problem solving',
  },
  {
    name: 'Embedding',
    input: 'Text or supported media',
    output: 'Vector',
    training: 'Representation learning',
    task: 'Similarity retrieval',
  },
  {
    name: 'Multimodal',
    input: 'Image, audio or text',
    output: 'Model-supported output modality',
    training: 'Multimodal training',
    task: 'Image understanding',
  },
];
const candidates = [
  { name: 'Model A', quality: 90, ms: 500, cost: 0.002 },
  { name: 'Model B', quality: 95, ms: 1200, cost: 0.008 },
  { name: 'Model C', quality: 89, ms: 1500, cost: 0.01 },
];
export default function ModelLab({ kind }: { kind: string }) {
  const [stage, setStage] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setStage((value) => {
          if (value >= 3) {
            setPlaying(false);
            return value;
          }
          return value + 1;
        }),
      1000 / speed,
    );
    return () => clearInterval(timer);
  }, [playing, speed]);
  const [model, setModel] = useState('Instruction'),
    [quality, setQuality] = useState(90),
    [maxLatency, setMaxLatency] = useState(1200);
  const [effort, setEffort] = useState('low'),
    [resolution, setResolution] = useState(224),
    [patch, setPatch] = useState(16);
  const current = families.find((f) => f.name === model)!;
  const feasible = candidates
    .filter((c) => c.quality >= quality && c.ms <= maxLatency)
    .sort((a, b) => a.cost - b.cost);
  return (
    <section className="figure">
      <div className="eyebrow">Interactive lab with illustrative fixtures</div>
      {kind === 'lifecycle' ? (
        <>
          <h2 className="section-title mt-2">Model family and lifecycle</h2>
          <label className="block mt-4">
            Model family
            <select
              className="field mt-1"
              value={model}
              onChange={(e) => {
                setModel(e.target.value);
                setStage(0);
                setPlaying(false);
              }}
            >
              {families.map((f) => (
                <option key={f.name}>{f.name}</option>
              ))}
            </select>
          </label>
          <div className="grid gap-2 mt-4">
            {[
              ['Training', current.training],
              ['Input', current.input],
              ['Inference output', current.output],
              ['Example application', current.task],
            ].map(([name, value], i) => (
              <div
                className={
                  'card !p-3 ' + (i === stage ? 'border-[var(--color-accent-text)] bg-[var(--color-accent-tint)]' : '')
                }
                key={name}
              >
                <p>{name}</p>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4 flex-wrap">
            <button className="button" disabled={stage === 3} onClick={() => setPlaying((v) => !v)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              className="button"
              disabled={stage === 3}
              onClick={() => setStage((s) => s + 1)}
            >
              Step
            </button>
            <button
              className="button"
              onClick={() => {
                setStage(0);
                setPlaying(false);
              }}
            >
              Reset
            </button>
            <label>
              Speed{' '}
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                <option value={0.5}>0.5×</option>
                <option value={1}>1×</option>
                <option value={2}>2×</option>
              </select>
            </label>
          </div>
        </>
      ) : kind === 'selection' ? (
        <>
          <h2 className="section-title mt-2">Quality, latency and cost frontier</h2>
          <p className="muted">
            Synthetic task-specific scores. Choose minimum quality and maximum latency.
          </p>
          <label className="block mt-3">
            Minimum success rate: {quality}%
            <input
              type="range"
              min={85}
              max={99}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </label>
          <label className="block mt-3">
            Maximum latency: {maxLatency} ms
            <input
              type="range"
              min={300}
              max={2000}
              step={100}
              value={maxLatency}
              onChange={(e) => setMaxLatency(Number(e.target.value))}
            />
          </label>
          <svg
            viewBox="0 0 300 180"
            className="w-full max-h-56"
            role="img"
            aria-label="Synthetic model quality versus latency plot"
          >
            <path d="M36 10V148H285" stroke="var(--color-muted)" fill="none" />
            {candidates.map((c) => (
              <g key={c.name}>
                <circle
                  cx={36 + (c.ms / 2000) * 230}
                  cy={150 - (c.quality - 85) * 12}
                  r={8}
                  fill={c.quality >= quality && c.ms <= maxLatency ? 'var(--color-accent-text)' : 'var(--color-art-n3)'}
                />
                <text
                  x={36 + (c.ms / 2000) * 230 + 10}
                  y={150 - (c.quality - 85) * 12}
                  fontSize="11"
                  fill="var(--color-ink)"
                >
                  {c.name}
                </text>
              </g>
            ))}
            <text x="190" y="168" fontSize="11" fill="var(--color-muted)">
              latency (ms)
            </text>
            <text x="40" y="12" fontSize="11" fill="var(--color-muted)">
              success (%)
            </text>
          </svg>
          <p role="status" className="mt-3 font-bold">
            {feasible.length
              ? 'Lowest-cost feasible candidate: ' +
                feasible[0].name +
                ' (USD ' +
                feasible[0].cost +
                ')'
              : 'No feasible candidate under these constraints'}
          </p>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">Reasoning budget and image patches</h2>
          <label className="block mt-3">
            Synthetic reasoning configuration
            <select
              className="field mt-1"
              value={effort}
              onChange={(e) => setEffort(e.target.value)}
            >
              <option value="low">Low effort — 6/10 successes, 1.2 s, USD 0.002</option>
              <option value="high">High effort — 8/10 successes, 4 s, USD 0.006</option>
            </select>
          </label>
          <p className="mono mt-3">
            Cost per success: USD{' '}
            {(effort === 'low' ? (0.002 * 10) / 6 : (0.006 * 10) / 8).toFixed(5)}
          </p>
          <label className="block mt-4">
            Image side length: {resolution}px
            <input
              type="range"
              min={112}
              max={448}
              step={112}
              value={resolution}
              onChange={(e) => setResolution(Number(e.target.value))}
            />
          </label>
          <label className="block mt-3">
            Patch side: {patch}px
            <select
              className="field mt-1"
              value={patch}
              onChange={(e) => setPatch(Number(e.target.value))}
            >
              <option value={8}>8</option>
              <option value={16}>16</option>
              <option value={32}>32</option>
            </select>
          </label>
          <svg
            viewBox="0 0 160 160"
            className="w-full max-h-48"
            role="img"
            aria-label="Toy nonoverlapping image patch grid"
          >
            <rect
              x="10"
              y="10"
              width="140"
              height="140"
              fill="var(--color-accent-tint)"
              stroke="var(--color-accent-text)"
            />
            {Array.from({ length: Math.floor(resolution / patch) - 1 }, (_, i) => (
              <g key={i}>
                <path
                  d={'M' + (10 + (140 * (i + 1)) / Math.floor(resolution / patch)) + ' 10V150'}
                  stroke="var(--color-rule)"
                />
                <path
                  d={'M10 ' + (10 + (140 * (i + 1)) / Math.floor(resolution / patch)) + 'H150'}
                  stroke="var(--color-rule)"
                />
              </g>
            ))}
          </svg>
          <p className="mono">
            Complete nonoverlapping patches: {Math.floor(resolution / patch) ** 2}
          </p>
          <p className="muted">
            Illustrates patch geometry only; actual provider tokenization may resize, pad, tile or
            pool image representations.
          </p>
        </>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { InferenceLab } from './InferenceLab';
import ContextLab from './ContextLab';
import RetrievalLab from './RetrievalLab';
import ProtocolLab from './ProtocolLab';
import RuntimeLab from './RuntimeLab';
import ProductionLab from './ProductionLab';
import ModelLab from './ModelLab';

function softmax(scores: number[]) {
  const peak = Math.max(...scores),
    values = scores.map((x) => Math.exp(x - peak)),
    total = values.reduce((a, b) => a + b, 0);
  return values.map((x) => x / total);
}
const rules = ['a b', 'ab a', 't h', 'th e', 'i n', 'e r'];
function toyId(token: string) {
  const merged = rules.findIndex((rule) => rule.replace(' ', '') === token);
  return merged < 0 ? token.codePointAt(0) : 0x110000 + merged;
}
function tokens(text: string, steps: number) {
  let parts = Array.from(text);
  rules.slice(0, steps).forEach((rule) => {
    const [a, b] = rule.split(' ');
    const out: string[] = [];
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === a && parts[i + 1] === b) {
        out.push(a + b);
        i++;
      } else out.push(parts[i]);
    }
    parts = out;
  });
  return parts;
}
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block my-3">
      {label} <span className="mono">{value}</span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
function Bars({ values, labels }: { values: number[]; labels: string[] }) {
  return (
    <div className="space-y-3 mt-4">
      {values.map((v, i) => (
        <div key={i} className="grid grid-cols-[80px_1fr_58px] items-center gap-2 text-sm">
          <span className="mono">{labels[i]}</span>
          <div className="progress-track !h-5">
            <span style={{ width: Math.max(0, Math.min(100, v * 100)) + '%' }} />
          </div>
          <span className="mono">{v.toFixed(3)}</span>
        </div>
      ))}
    </div>
  );
}
export default function VisualLab({ kind, lessonId }: { kind: string; lessonId?: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <fieldset disabled={!ready} className="min-w-0">
      {['kv', 'stream', 'schema', 'batch'].includes(kind) ? (
        <InferenceLab kind={kind} />
      ) : ['context', 'compact', 'skills', 'isolation', 'cache', 'eval'].includes(kind) ? (
        <ContextLab kind={kind} />
      ) : [
          'vector',
          'ingest',
          'chunk',
          'rank',
          'ann',
          'fusion',
          'rag',
          'query',
          'ground',
          'graph',
          'metrics',
        ].includes(kind) ? (
        <RetrievalLab kind={kind} />
      ) : ['protocol', 'auth', 'webhook', 'rpc', 'a2a'].includes(kind) ? (
        <ProtocolLab kind={kind} />
      ) : ['workflow', 'durable', 'approval', 'policy', 'lease', 'replay'].includes(kind) ? (
        <RuntimeLab kind={kind} lessonId={lessonId} />
      ) : ['infra', 'stats', 'judge', 'trace', 'cost', 'release'].includes(kind) ? (
        <ProductionLab kind={kind} />
      ) : ['lifecycle', 'selection', 'reasoning'].includes(kind) ? (
        <ModelLab kind={kind} />
      ) : (
        <FoundationLab kind={kind} />
      )}
    </fieldset>
  );
}
function FoundationLab({ kind }: { kind: string }) {
  const [text, setText] = useState('the theater ababa');
  const [step, setStep] = useState(0);
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [temp, setTemp] = useState(1);
  const [p, setP] = useState(1);
  const [seed, setSeed] = useState(17);
  const [sample, setSample] = useState('');
  const [mask, setMask] = useState(true);
  const [q, setQ] = useState(2);
  const max = rules.length;
  useEffect(() => {
    if (!play) return;
    const timer = setInterval(
      () =>
        setStep((s) => {
          if (s >= max) {
            setPlay(false);
            return s;
          }
          return s + 1;
        }),
      1000 / speed,
    );
    return () => clearInterval(timer);
  }, [play, max, speed]);
  const probabilities = softmax([3, 2, 1, 0].map((x) => x / temp));
  let cumulative = 0;
  const kept = probabilities.map((x) => {
    if (cumulative >= p) return 0;
    cumulative += x;
    return x;
  });
  const mass = kept.reduce((a, b) => a + b, 0);
  const normalized = kept.map((x) => x / mass);
  const matrix = [
    [1, 0],
    [0, 1],
    [1, 1],
  ].map((x, i) =>
    softmax(
      [
        [1, 0],
        [0, 1],
        [1, 1],
      ].map((k, j) =>
        mask && j > i ? -Infinity : ((x[0] * k[0] + x[1] * k[1]) * q) / Math.sqrt(2),
      ),
    ),
  );
  function draw() {
    const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    setSeed(next);
    let r = next / 2 ** 32;
    const index = normalized.findIndex((n) => {
      r -= n;
      return r < 0;
    });
    setSample(['A', 'B', 'C', 'D'][Math.max(0, index)]);
  }
  return (
    <section className="figure" aria-label="Interactive visualization">
      <div className="eyebrow">Interactive lab with a deterministic toy model</div>
      {kind === 'tokenizer' ? (
        <>
          <h2 className="section-title my-2">BPE merge explorer</h2>
          <p className="muted text-sm">
            Character-based fixture with a fixed merge order. Real byte-pair tokenizers learn merges
            from a corpus. Displayed IDs are synthetic Unicode or merge-derived IDs.
          </p>
          <label className="block mt-4">
            Input text
            <input className="field mt-1" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2 my-5">
            {tokens(text, step).map((token, i) => (
              <span
                key={i}
                className="mono rounded border border-[var(--color-rule)] bg-[var(--color-accent-tint)] px-2 py-1"
              >
                {token === ' ' ? '␣' : token}
                <small className="block muted text-center">{toyId(token)}</small>
              </span>
            ))}
          </div>
          <p className="mono">
            {tokens(text, step).length} tokens · {step} / {max} rules applied
          </p>
        </>
      ) : kind === 'attention' ? (
        <>
          <h2 className="section-title my-2">Scaled dot-product attention</h2>
          <p className="muted">Each row is a query. Columns are keys. The row sums to one.</p>
          <Range label="Dot-product multiplier" value={q} min={1} max={8} onChange={setQ} />
          <label className="flex gap-2">
            <input type="checkbox" checked={mask} onChange={(e) => setMask(e.target.checked)} />
            Causal mask
          </label>
          <table className="w-full text-center mono mt-4">
            <thead>
              <tr>
                <th>Q / K</th>
                {[0, 1, 2].map((i) => (
                  <th key={i}>K{i + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i}>
                  <th>Q{i + 1}</th>
                  {row.map((n, j) => (
                    <td
                      key={j}
                      className="p-4 border border-[var(--color-rule)]"
                      style={{
                        background:
                          'color-mix(in srgb, var(--color-accent-text) ' +
                          Math.round(n * 75) +
                          '%, var(--color-surface))',
                        color: n > 0.55 ? 'var(--color-paper)' : 'var(--color-ink)',
                      }}
                    >
                      {n.toFixed(3)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : kind === 'sampling' ? (
        <>
          <h2 className="section-title my-2">Next-token sampling</h2>
          <Range
            label="Temperature"
            value={temp}
            min={0.2}
            max={3}
            step={0.1}
            onChange={(v) => {
              setTemp(v);
              setSample('');
            }}
          />
          <Range
            label="Top-p"
            value={p}
            min={0.1}
            max={1}
            step={0.05}
            onChange={(v) => {
              setP(v);
              setSample('');
            }}
          />
          <Bars values={normalized} labels={['A', 'B', 'C', 'D']} />
          <div className="flex items-center gap-2 mt-4">
            <button className="button primary" onClick={draw}>
              Draw token
            </button>
            <button
              className="button"
              onClick={() => {
                setSeed(17);
                setSample('');
              }}
            >
              Reset seed
            </button>
            <span role="status" className="mono">
              {sample ? 'Sample: ' + sample : 'Seed ' + seed}
            </span>
          </div>
        </>
      ) : null}
      {kind === 'tokenizer' && (
        <div className="flex items-center flex-wrap gap-2 mt-4">
          <button className="button" onClick={() => setPlay(!play)} disabled={step === max}>
            {play ? 'Pause' : 'Play'}
          </button>
          <button
            className="button"
            disabled={step === max}
            onClick={() => setStep((s) => Math.min(max, s + 1))}
          >
            Step
          </button>
          <button
            className="button"
            onClick={() => {
              setPlay(false);
              setStep(0);
            }}
          >
            Reset
          </button>
          <label className="inline-flex items-center gap-1.5 text-sm">
            <span>Speed</span>
            <select
              className="field !w-auto !py-1 !px-2"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              <option value={0.5}>0.5×</option>
              <option value={1}>1×</option>
              <option value={2}>2×</option>
            </select>
          </label>
        </div>
      )}
    </section>
  );
}

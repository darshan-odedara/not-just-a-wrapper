import { useEffect, useState } from 'react';
import { Actions, LabFrame } from './ui';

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

export default function TokenizerLab() {
  const [text, setText] = useState('the theater ababa');
  const [step, setStep] = useState(0);
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(1);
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
  const parts = tokens(text, step);
  return (
    <LabFrame
      id="tokenizer"
      title="BPE merge explorer"
      label="Interactive lab with a deterministic toy model"
      intro="Character-based fixture with a fixed merge order. Real byte-pair tokenizers learn merges from a corpus. Displayed IDs are synthetic Unicode or merge-derived IDs."
    >
      <label className="block">
        Input text
        <input className="field mt-1" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2 my-5">
        {parts.map((token, i) => (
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
        {parts.length} tokens, {step} of {max} rules applied
      </p>
      <Actions>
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
      </Actions>
    </LabFrame>
  );
}

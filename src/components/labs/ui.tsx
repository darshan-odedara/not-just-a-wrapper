import { useEffect, useState, type ReactNode } from 'react';

// Shared building blocks for every lab. Labs are flat: one frame, no cards inside it.

export function LabFrame({
  id,
  title,
  label = 'Interactive lab',
  intro,
  children,
}: {
  /** Registry id, written to data-lab. */
  id: string;
  title: string;
  /** Small line above the title, sentence case, no middle dots. */
  label?: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  // Controls stay disabled until hydration so an early click is never lost.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <section className="figure lab" data-lab={id} aria-label={title}>
      <header className="lab-head">
        <p className="eyebrow">{label}</p>
        <h3 className="lab-title">{title}</h3>
        {intro && <p className="lab-intro">{intro}</p>}
      </header>
      <fieldset disabled={!ready} className="lab-body">
        {children}
      </fieldset>
    </section>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  /** Also the accessible name of the range input. */
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  /** Optional formatted value shown beside the label. */
  display?: ReactNode;
  onChange: (value: number) => void;
}) {
  return (
    <label className="lab-slider">
      <span className="lab-slider-head">
        <span>{label}</span>
        <span className="mono">{display ?? value}</span>
      </span>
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

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="lab-toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

/** Horizontal bars for values in 0..1. */
export function Bars({ values, labels }: { values: number[]; labels: string[] }) {
  return (
    <div className="lab-bars">
      {values.map((v, i) => (
        <div key={i} className="lab-bar">
          <span className="mono">{labels[i]}</span>
          <div className="progress-track">
            <span style={{ width: Math.max(0, Math.min(100, v * 100)) + '%' }} />
          </div>
          <span className="mono">{v.toFixed(3)}</span>
        </div>
      ))}
    </div>
  );
}

/** A row of figures: a label over a large number. Use instead of nested cards. */
export function Stats({ items }: { items: [label: ReactNode, value: ReactNode][] }) {
  return (
    <dl className="lab-stats">
      {items.map(([label, value], i) => (
        <div key={i}>
          <dt>{label}</dt>
          <dd className="mono">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** An ordered timeline. Steps before `current` are done; `current` is highlighted. */
export function Steps({
  items,
  current,
  tone = 'accent',
}: {
  items: ReactNode[];
  current: number;
  tone?: 'accent' | 'signal';
}) {
  return (
    <ol className="lab-steps" data-tone={tone}>
      {items.map((item, i) => (
        <li key={i} data-state={i < current ? 'done' : i === current ? 'current' : 'todo'}>
          {item}
        </li>
      ))}
    </ol>
  );
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="lab-actions">{children}</div>;
}

export function Status({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p role="status" className={'lab-status ' + className}>
      {children}
    </p>
  );
}

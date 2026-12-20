import { useEffect, useState } from 'react';
import { experiments } from './experiments';
import { traces } from './traces';

export default function CaseLab({ id }: { id: string }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const experiment = experiments[id];
  const trace = traces[id];
  const [values, setValues] = useState(() => experiment?.axes.map((a) => a[1]) ?? [0, 0]);
  const [index, setIndex] = useState(0);
  const readings = experiment?.run(values[0], values[1]);
  const steps = trace?.[3](!!values[0], !!values[1]);
  function update(i: number, value: number) {
    setValues((prev) => prev.map((v, j) => (i === j ? value : v)));
    setIndex(0);
  }
  return (
    <fieldset data-case={id} disabled={!ready} className="figure min-w-0">
      <div className="eyebrow">Interactive case · synthetic data</div>
      <h2 className="section-title my-2">{experiment?.title ?? trace[0]}</h2>
      <p className="muted">{experiment?.assumptions ?? trace[1]}</p>
      {experiment ? (
        <>
          {experiment.axes.map(([label, , min, max, step], i) => (
            <label key={label} className="block mt-4">
              {label} · {values[i]}
              <input
                aria-label={label}
                type="range"
                min={min}
                max={max}
                step={step ?? 1}
                value={values[i]}
                onChange={(e) => update(i, Number(e.target.value))}
              />
            </label>
          ))}
          <div role="status" className="mt-4">
            <div className="grid sm:grid-cols-2 gap-3 my-3">
              {[readings[0], readings[1]].map(([name, v, unit]) => (
                <div
                  key={name}
                  className="rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4"
                >
                  <p className="text-xs muted uppercase tracking-[0.06em] mono">{name}</p>
                  <strong className="mono text-2xl font-semibold mt-1 block">
                    {v} <span className="text-sm font-normal muted">{unit}</span>
                  </strong>
                </div>
              ))}
            </div>
            <p className="text-sm leading-relaxed rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-accent-tint)] px-4 py-3">
              {readings[2]}
            </p>
          </div>
        </>
      ) : (
        <>
          {trace[2].map((label, i) => (
            <label key={label} className="flex gap-2 mt-3">
              <input
                type="checkbox"
                checked={!!values[i]}
                onChange={(e) => update(i, Number(e.target.checked))}
              />
              {label}
            </label>
          ))}
          <ol className="space-y-2 mt-4" role="list">
            {steps.slice(0, index + 1).map((step, i) => (
              <li
                key={i}
                aria-current={i === index ? 'step' : undefined}
                className={
                  'rounded p-3 ' +
                  (i === index ? 'bg-[var(--color-accent-tint)]' : 'border border-[var(--color-rule)]')
                }
              >
                {i + 1}. {step}
              </li>
            ))}
          </ol>
          <p role="status" className="sr-only">
            {steps[index]}
          </p>
          <button
            className="button primary mt-4 mr-2"
            disabled={index + 1 >= steps.length}
            onClick={() => setIndex((i) => i + 1)}
          >
            Next event
          </button>
        </>
      )}
      <button
        className="button mt-4"
        onClick={() => {
          setIndex(0);
          setValues(experiment?.axes.map((a) => a[1]) ?? [0, 0]);
        }}
      >
        Reset case
      </button>
    </fieldset>
  );
}

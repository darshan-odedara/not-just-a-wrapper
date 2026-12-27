import { useState } from 'react';
import { experiments } from '../visualizations/experiments';
import { traces } from '../visualizations/traces';
import type { LabProps } from '../../lib/lab-types';
import { Actions, LabFrame, Slider, Stats, Status, Toggle } from './ui';

// A lesson-specific case: either a two-slider experiment with two readings, or a two-switch
// trace stepped one event at a time. The data lives in experiments.ts and traces.ts.
export default function CaseLab({ lessonId = '' }: LabProps) {
  const experiment = experiments[lessonId];
  const trace = traces[lessonId];
  const initial = () => experiment?.axes.map((a) => a[1]) ?? [0, 0];
  const [values, setValues] = useState(initial);
  const [index, setIndex] = useState(0);
  if (!experiment && !trace) return null;
  function update(i: number, value: number) {
    setValues((prev) => prev.map((v, j) => (i === j ? value : v)));
    setIndex(0);
  }
  const reset = (
    <button
      className="button"
      onClick={() => {
        setIndex(0);
        setValues(initial());
      }}
    >
      Reset case
    </button>
  );
  if (experiment) {
    const [a, b, note] = experiment.run(values[0], values[1]);
    return (
      <LabFrame
        id={'case-' + lessonId}
        title={experiment.title}
        label="Interactive case with synthetic data"
        intro={experiment.assumptions}
      >
        <div data-case={lessonId}>
          <p className="lab-note">Before moving {experiment.axes[0][0]}, predict what will happen to {a[0]}. Keep {experiment.axes[1][0]} fixed for the first run. Reset to compare.</p>
          {experiment.axes.map(([label, , min, max, step], i) => (
            <Slider
              key={label}
              label={label}
              value={values[i]}
              min={min}
              max={max}
              step={step ?? 1}
              onChange={(v) => update(i, v)}
            />
          ))}
          <div role="status">
            <Stats
              items={[a, b].map(([name, v, unit]) => [
                name,
                <>
                  {v} <small>{unit}</small>
                </>,
              ])}
            />
            <p className="lab-note">{note}</p>
          </div>
          <Actions>{reset}</Actions>
        </div>
      </LabFrame>
    );
  }
  const [title, question, controls, run] = trace;
  const steps = run(!!values[0], !!values[1]);
  return (
    <LabFrame id={'case-' + lessonId} title={title} label="Interactive case with synthetic data" intro={question}>
      <div data-case={lessonId}>
        <p className="lab-note">Follow the first run to the end. Reset and change only “{controls[0]}”. Predict the first event that will differ.</p>
        {controls.map((label, i) => (
          <Toggle key={label} label={label} checked={!!values[i]} onChange={(on) => update(i, Number(on))} />
        ))}
        <ol className="lab-steps">
          {steps.slice(0, index + 1).map((step, i) => (
            <li key={i} data-state={i === index ? 'current' : 'done'} aria-current={i === index ? 'step' : undefined}>
              {step}
            </li>
          ))}
        </ol>
        <Status className="sr-only">{steps[index]}</Status>
        <Actions>
          <button
            className="button primary"
            disabled={index + 1 >= steps.length}
            onClick={() => setIndex((i) => i + 1)}
          >
            Next event
          </button>
          {reset}
        </Actions>
      </div>
    </LabFrame>
  );
}

import { useState, type ReactNode } from 'react';
import { Actions, LabFrame, Slider, Stats, Status, Steps, Toggle } from './ui';
import type { Measurement, Scenario } from '../../lib/lab-info/simulation';
import './_simulation.css';

export function MeasureLab({
  id,
  model,
  children,
}: {
  id: string;
  model: Measurement;
  children: (x: number, y: number, first: number, second: number) => ReactNode;
}) {
  const initial = model.axes.map((axis) => axis[1]);
  const [values, set] = useState(initial);
  const [x, y] = values;
  const [a, b, note] = model.run(x, y);
  return (
    <LabFrame id={id} title={model.title} intro={model.summary}>
      <p className="lab-note">{model.howToUse[0]}</p>
      {model.axes.map(([label, , min, max, step], i) => (
        <Slider
          key={label}
          {...{ label, min, max, step }}
          value={values[i]}
          onChange={(v) => set(values.map((old, j) => (i === j ? v : old)))}
        />
      ))}
      <div className="simulation">{children(x, y, a[1], b[1])}</div>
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
      <Actions>
        <button className="button" onClick={() => set(initial)}>
          Reset lab
        </button>
      </Actions>
    </LabFrame>
  );
}

export function EventLab({
  id,
  model,
  children,
}: {
  id: string;
  model: Scenario;
  children: (first: boolean, second: boolean, event: number) => ReactNode;
}) {
  const [values, set] = useState([false, false]);
  const [index, seek] = useState(0);
  const [a, b] = values;
  const steps = model.run(a, b);
  const reset = (next: boolean[]) => {
    set(next);
    seek(0);
  };
  return (
    <LabFrame id={id} title={model.title} intro={model.summary}>
      <p className="lab-note">{model.howToUse[0]}</p>
      {model.controls.map((label, i) => (
        <Toggle
          key={label}
          label={label}
          checked={values[i]}
          onChange={(v) => reset(values.map((old, j) => (i === j ? v : old)))}
        />
      ))}
      <div className="simulation">{children(a, b, index)}</div>
      <Steps items={steps.slice(0, index + 1)} current={index} />
      <Status className="sr-only">{steps[index]}</Status>
      <Actions>
        <button className="button" disabled={index === 0} onClick={() => seek(index - 1)}>
          Back
        </button>
        <button
          className="button primary"
          disabled={index + 1 === steps.length}
          onClick={() => seek(index + 1)}
        >
          Next event
        </button>
        <button className="button" onClick={() => reset([false, false])}>
          Reset lab
        </button>
      </Actions>
    </LabFrame>
  );
}

// Rows use a shared origin and scale. Spans are [start, end), in the units on the axis.
type Span = [label: string, start: number, end: number];
export function Plot({
  title,
  max,
  rows,
  unit = '',
  mark,
}: {
  title: string;
  max: number;
  rows: Span[];
  unit?: string;
  mark?: [label: string, value: number];
}) {
  const percent = (v: number) => (100 * v) / max + '%';
  return (
    <figure>
      <figcaption>{title}</figcaption>
      {mark && (
        <div className="plot-key">
          {mark[0]} · {mark[1]}
          {unit}
        </div>
      )}
      {rows.map(([name, start, end]) => (
        <div className="plot-row" key={name}>
          <div>
            <span>{name}</span>
            <span className="mono">
              {start !== 0 && <>{start}–</>}
              {end}
              {unit}
            </span>
          </div>
          <div className="plot-track" aria-hidden="true">
            <span style={{ marginLeft: percent(start), width: percent(end - start) }} />
            {mark && <i style={{ left: percent(mark[1]) }} />}
          </div>
        </div>
      ))}
    </figure>
  );
}

export function Ledger({
  title,
  headings,
  rows,
  active,
  column,
}: {
  title: string;
  headings: string[];
  rows: ReactNode[][];
  active?: number;
  column?: number;
}) {
  return (
    <table>
      <caption>{title}</caption>
      <thead>
        <tr>
          {headings.map((h) => (
            <th scope="col" key={h}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells], i) => (
          <tr key={i} aria-current={i === active && column === undefined ? 'step' : undefined}>
            <th scope="row">{name}</th>
            {cells.map((cell, j) => (
              <td key={j} aria-current={i === active && j === column ? 'step' : undefined}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Labeled cells keep the selected path legible without relying on color.
export function Path({
  title,
  nodes,
  active,
}: {
  title: string;
  nodes: ReactNode[];
  active?: number;
}) {
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <ol className="sim-path">
        {nodes.map((node, i) => (
          <li key={i} aria-current={i === active ? 'step' : undefined}>
            {node}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function Tiles({ title, cells }: { title: string; cells: string[] }) {
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <div className="sim-tiles">
        {cells.map((v, i) => (
          <span key={i} data-tile={v}>
            {v}
          </span>
        ))}
      </div>
    </figure>
  );
}

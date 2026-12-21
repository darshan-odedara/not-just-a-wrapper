import { useState } from 'react';
import { softmax } from './_foundation';
import { LabFrame, Slider, Toggle } from './ui';

const vectors = [
  [1, 0],
  [0, 1],
  [1, 1],
];

export default function AttentionLab() {
  const [mask, setMask] = useState(true);
  const [q, setQ] = useState(2);
  const matrix = vectors.map((x, i) =>
    softmax(
      vectors.map((k, j) =>
        mask && j > i ? -Infinity : ((x[0] * k[0] + x[1] * k[1]) * q) / Math.sqrt(2),
      ),
    ),
  );
  return (
    <LabFrame
      id="attention"
      title="Scaled dot-product attention"
      label="Interactive lab with a deterministic toy model"
      intro="Each row is a query. Columns are keys. The row sums to one."
    >
      <Slider label="Dot-product multiplier" value={q} min={1} max={8} onChange={setQ} />
      <Toggle label="Causal mask" checked={mask} onChange={setMask} />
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
    </LabFrame>
  );
}

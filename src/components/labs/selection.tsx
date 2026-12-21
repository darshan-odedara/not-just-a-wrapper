import { useState } from 'react';
import { LabFrame, Slider, Status } from './ui';

const candidates = [
  { name: 'Model A', quality: 90, ms: 500, cost: 0.002 },
  { name: 'Model B', quality: 95, ms: 1200, cost: 0.008 },
  { name: 'Model C', quality: 89, ms: 1500, cost: 0.01 },
];

export default function SelectionLab() {
  const [quality, setQuality] = useState(90),
    [maxLatency, setMaxLatency] = useState(1200);
  const feasible = candidates
    .filter((c) => c.quality >= quality && c.ms <= maxLatency)
    .sort((a, b) => a.cost - b.cost);
  return (
    <LabFrame
      id="selection"
      title="Quality, latency and cost frontier"
      label="Interactive lab with illustrative fixtures"
      intro="Synthetic task-specific scores. Choose minimum quality and maximum latency."
    >
      <Slider
        label="Minimum success rate"
        value={quality}
        min={85}
        max={99}
        display={quality + '%'}
        onChange={setQuality}
      />
      <Slider
        label="Maximum latency"
        value={maxLatency}
        min={300}
        max={2000}
        step={100}
        display={maxLatency + ' ms'}
        onChange={setMaxLatency}
      />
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
              fill={
                c.quality >= quality && c.ms <= maxLatency
                  ? 'var(--color-accent-text)'
                  : 'var(--color-art-n3)'
              }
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
      <Status className="font-bold">
        {feasible.length
          ? 'Lowest-cost feasible candidate: ' +
            feasible[0].name +
            ' (USD ' +
            feasible[0].cost +
            ')'
          : 'No feasible candidate under these constraints'}
      </Status>
    </LabFrame>
  );
}

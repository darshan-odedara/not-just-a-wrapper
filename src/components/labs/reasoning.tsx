import { useState } from 'react';
import { LabFrame, Slider } from './ui';

export default function ReasoningLab() {
  const [effort, setEffort] = useState('low'),
    [resolution, setResolution] = useState(224),
    [patch, setPatch] = useState(16);
  const side = Math.floor(resolution / patch);
  return (
    <LabFrame
      id="reasoning"
      title="Reasoning budget and image patches"
      label="Interactive lab with illustrative fixtures"
    >
      <label className="block">
        Synthetic reasoning configuration
        <select className="field mt-1" value={effort} onChange={(e) => setEffort(e.target.value)}>
          <option value="low">Low effort: 6/10 successes, 1.2 s, USD 0.002</option>
          <option value="high">High effort: 8/10 successes, 4 s, USD 0.006</option>
        </select>
      </label>
      <p className="mono mt-3">
        Cost per success: USD {(effort === 'low' ? (0.002 * 10) / 6 : (0.006 * 10) / 8).toFixed(5)}
      </p>
      <Slider
        label="Image side length"
        value={resolution}
        min={112}
        max={448}
        step={112}
        display={resolution + 'px'}
        onChange={setResolution}
      />
      <label className="block">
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
        {Array.from({ length: side - 1 }, (_, i) => (
          <g key={i}>
            <path d={'M' + (10 + (140 * (i + 1)) / side) + ' 10V150'} stroke="var(--color-rule)" />
            <path d={'M10 ' + (10 + (140 * (i + 1)) / side) + 'H150'} stroke="var(--color-rule)" />
          </g>
        ))}
      </svg>
      <p className="mono">Complete nonoverlapping patches: {side ** 2}</p>
      <p className="muted">
        Illustrates patch geometry only; actual provider tokenization may resize, pad, tile or pool
        image representations.
      </p>
    </LabFrame>
  );
}

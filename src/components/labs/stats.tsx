import { useState } from 'react';
import { productionLabel } from './_runtime';
import { LabFrame, Slider, Stats } from './ui';

export default function StatsLab() {
  const [prob, setProb] = useState(0.8);
  const [attempts, setAttempts] = useState(3);
  const [n, setN] = useState(100);
  // Wilson score interval at 95% for an observed rate of `prob` over `n` trials.
  const stderr = Math.sqrt((prob * (1 - prob)) / n);
  const center = (prob + 1.96 ** 2 / (2 * n)) / (1 + 1.96 ** 2 / n);
  const radius = (1.96 * Math.sqrt(stderr ** 2 + 1.96 ** 2 / (4 * n * n))) / (1 + 1.96 ** 2 / n);
  return (
    <LabFrame id="stats" title="Trial probability and uncertainty" label={productionLabel}>
      <Slider
        label="Per-trial success probability"
        value={prob}
        min={0.05}
        max={0.95}
        step={0.05}
        onChange={setProb}
      />
      <Slider
        label="Independent attempts (k)"
        value={attempts}
        min={1}
        max={10}
        onChange={setAttempts}
      />
      <Slider label="Sample size" value={n} min={20} max={500} step={20} onChange={setN} />
      <Stats
        items={[
          ['Pass@k (≥1)', ((1 - (1 - prob) ** attempts) * 100).toFixed(1) + '%'],
          ['Pass^k (all)', (prob ** attempts * 100).toFixed(1) + '%'],
          [
            'Approximate Wilson 95% interval for observed rate',
            (100 * Math.max(0, center - radius)).toFixed(1) +
              '%–' +
              (100 * Math.min(1, center + radius)).toFixed(1) +
              '%',
          ],
        ]}
      />
    </LabFrame>
  );
}

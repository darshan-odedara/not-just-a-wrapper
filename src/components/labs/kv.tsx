import { useState } from 'react';
import { LabFrame, Slider, Stats } from './ui';

export default function KvLab() {
  const [length, setLength] = useState(4096),
    [batch, setBatch] = useState(4),
    [heads, setHeads] = useState(8),
    [precision, setPrecision] = useState(2);
  const cache = (2 * 32 * length * heads * 128 * precision * batch) / 1024 ** 3;
  return (
    <LabFrame
      id="kv"
      title="KV cache memory estimator"
      label="Interactive lab with a synthetic fixture"
      intro="Fixed architecture: 32 layers, 128 dimensions per head. Excludes weights, activations and allocation overhead."
    >
      <Slider
        label="Tokens per sequence"
        value={length}
        min={1024}
        max={32768}
        step={1024}
        onChange={setLength}
      />
      <Slider label="Active sequences" value={batch} min={1} max={32} onChange={setBatch} />
      <Slider label="KV heads" value={heads} min={2} max={32} step={2} onChange={setHeads} />
      <Slider label="Bytes per element" value={precision} min={1} max={4} onChange={setPrecision} />
      <Stats items={[['Estimated cache footprint', cache.toFixed(2) + ' GiB']]} />
      <div className="progress-track mt-3">
        <span style={{ width: Math.min((cache / 24) * 100, 100) + '%' }} />
      </div>
      <p className="mt-2">
        {cache > 24
          ? 'Exceeds hypothetical 24 GiB budget'
          : 'Within hypothetical 24 GiB cache-only budget'}
      </p>
    </LabFrame>
  );
}

import { useState } from 'react';
import { softmax } from './_foundation';
import { Actions, Bars, LabFrame, Slider, Status } from './ui';

export default function SamplingLab() {
  const [temp, setTemp] = useState(1);
  const [p, setP] = useState(1);
  const [seed, setSeed] = useState(17);
  const [sample, setSample] = useState('');
  const probabilities = softmax([3, 2, 1, 0].map((x) => x / temp));
  let cumulative = 0;
  const kept = probabilities.map((x) => {
    if (cumulative >= p) return 0;
    cumulative += x;
    return x;
  });
  const mass = kept.reduce((a, b) => a + b, 0);
  const normalized = kept.map((x) => x / mass);
  function draw() {
    const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    setSeed(next);
    let r = next / 2 ** 32;
    const index = normalized.findIndex((n) => {
      r -= n;
      return r < 0;
    });
    setSample(['A', 'B', 'C', 'D'][Math.max(0, index)]);
  }
  return (
    <LabFrame
      id="sampling"
      title="Next-token sampling"
      label="Interactive lab with a deterministic toy model"
    >
      <Slider
        label="Temperature"
        value={temp}
        min={0.2}
        max={3}
        step={0.1}
        onChange={(v) => {
          setTemp(v);
          setSample('');
        }}
      />
      <Slider
        label="Top-p"
        value={p}
        min={0.1}
        max={1}
        step={0.05}
        onChange={(v) => {
          setP(v);
          setSample('');
        }}
      />
      <Bars values={normalized} labels={['A', 'B', 'C', 'D']} />
      <Actions>
        <button className="button primary" onClick={draw}>
          Draw token
        </button>
        <button
          className="button"
          onClick={() => {
            setSeed(17);
            setSample('');
          }}
        >
          Reset seed
        </button>
      </Actions>
      <Status className="mono">{sample ? 'Sample: ' + sample : 'Seed ' + seed}</Status>
    </LabFrame>
  );
}

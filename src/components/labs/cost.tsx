import { useState } from 'react';
import { productionLabel } from './_runtime';
import { LabFrame, Slider, Stats } from './ui';

export default function CostLab() {
  const [input, setInput] = useState(1000);
  const [output, setOutput] = useState(400);
  const [success, setSuccess] = useState(75);
  const cost = (input * 2) / 1e6 + (output * 8) / 1e6;
  return (
    <LabFrame
      id="cost"
      title="Token cost calculator"
      label={productionLabel}
      intro="Synthetic rates: USD 2 per million input tokens and USD 8 per million output tokens."
    >
      <Slider
        label="Input tokens"
        value={input}
        min={100}
        max={10000}
        step={100}
        onChange={setInput}
      />
      <Slider
        label="Output tokens"
        value={output}
        min={100}
        max={3000}
        step={100}
        onChange={setOutput}
      />
      <Slider
        label="Successful attempts per 100"
        value={success}
        min={1}
        max={100}
        onChange={setSuccess}
      />
      <Stats
        items={[
          ['Per call', 'USD ' + cost.toFixed(5)],
          ['Per successful outcome', 'USD ' + ((100 * cost) / success).toFixed(5)],
        ]}
      />
    </LabFrame>
  );
}

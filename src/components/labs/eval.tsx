import { useState } from 'react';
import { CONTEXT_LABEL } from './_context';
import { LabFrame, Slider } from './ui';

// Success needs the evidence to be retrieved and then used correctly, so the two rates multiply.
export default function EvalLab() {
  const [recall, setRecall] = useState(75);
  const [generation, setGeneration] = useState(85);
  const success = (recall * generation) / 100;
  return (
    <LabFrame
      id="eval"
      title="Context quality ablation"
      label={CONTEXT_LABEL}
      intro="Simplified model assumes answer success requires retrieved evidence and then correct generation."
    >
      <Slider
        label="Evidence recall"
        value={recall}
        min={0}
        max={100}
        display={recall + '%'}
        onChange={setRecall}
      />
      <Slider
        label="Conditional generation success"
        value={generation}
        min={0}
        max={100}
        display={generation + '%'}
        onChange={setGeneration}
      />
      <p className="mono mt-4">Expected total success: {success.toFixed(1)}%</p>
      <div className="progress-track mt-3">
        <span style={{ width: success + '%' }} />
      </div>
    </LabFrame>
  );
}

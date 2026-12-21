import { useState } from 'react';
import { productionLabel } from './_runtime';
import { LabFrame, Slider, Status, Toggle } from './ui';

export default function ReleaseLab() {
  const [candidate, setCandidate] = useState(88);
  const [baseline, setBaseline] = useState(85);
  const [severe, setSevere] = useState(false);
  const pass = candidate >= baseline && !severe;
  return (
    <LabFrame
      id="release"
      title="Release regression gate"
      label={productionLabel}
      intro="Illustrative gate requires no aggregate regression and no severe policy failure. Real gates also require uncertainty and operational limits."
    >
      <Slider
        label="Baseline successes per 100"
        value={baseline}
        min={0}
        max={100}
        onChange={setBaseline}
      />
      <Slider
        label="Candidate successes per 100"
        value={candidate}
        min={0}
        max={100}
        onChange={setCandidate}
      />
      <Toggle label="Severe policy regression detected" checked={severe} onChange={setSevere} />
      <div className="well">
        <p className="mono">Delta: {candidate - baseline} percentage points</p>
        <Status className="font-bold">{pass ? 'Eligible for next review' : 'Block release'}</Status>
      </div>
    </LabFrame>
  );
}

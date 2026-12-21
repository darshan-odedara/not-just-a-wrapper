import { useState } from 'react';
import { LabFrame, Slider } from './ui';
import { LABEL } from './_retrieval';

const visitOrder = ['C', 'A', 'F', 'D', 'B', 'E'];
const exact = ['A', 'B', 'D'];

export default function AnnLab() {
  const [breadth, setBreadth] = useState(3);
  const found = visitOrder.slice(0, breadth).filter((id) => exact.includes(id)).length;
  return (
    <LabFrame
      id="ann"
      title="Candidate search breadth"
      label={LABEL}
      intro="Toy visit order C → A → F → D → B → E. Exact top three are A, B, D. This illustrates candidate coverage, not a full HNSW implementation."
    >
      <Slider label="Visited candidates" value={breadth} min={1} max={6} onChange={setBreadth} />
      <div className="flex flex-wrap gap-2 mt-3">
        {visitOrder.map((id, i) => (
          <span className={'pill ' + (i < breadth ? 'bg-[var(--color-accent-tint)]' : '')} key={id}>
            {id} {i < breadth ? '✓' : ''}
          </span>
        ))}
      </div>
      <p className="mono mt-3">Exact neighbors discovered: {found} of 3</p>
    </LabFrame>
  );
}

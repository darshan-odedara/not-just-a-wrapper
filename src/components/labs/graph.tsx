import { Fragment, useState } from 'react';
import { LabFrame, Slider, Status } from './ui';
import { LABEL } from './_retrieval';

const path = ['Service A', 'Endpoint E', 'Table T', 'Customer data'];

export default function GraphLab() {
  const [depth, setDepth] = useState(2);
  return (
    <LabFrame id="graph" title="Relationship traversal" label={LABEL}>
      <Slider label="Traversal depth" value={depth} min={0} max={3} onChange={setDepth} />
      <div className="flex gap-2 flex-wrap items-center mt-4">
        {path.map((item, i) => (
          <Fragment key={item}>
            {i > 0 && (
              <span aria-hidden="true" className="muted">
                →
              </span>
            )}
            <span className={'pill ' + (i <= depth ? 'bg-[var(--color-accent-tint)]' : 'opacity-50')}>
              {item}
            </span>
          </Fragment>
        ))}
      </div>
      <Status className="mt-3 mono">
        {depth === 3
          ? 'Reached customer data via three evidence-backed edges'
          : 'Traversal stops at ' + ['service', 'endpoint', 'table'][depth]}
      </Status>
    </LabFrame>
  );
}

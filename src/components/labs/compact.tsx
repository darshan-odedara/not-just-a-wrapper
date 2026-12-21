import { useState } from 'react';
import { CONTEXT_LABEL, facts } from './_context';
import { LabFrame, Status, Toggle } from './ui';

// The first four facts are critical; the handoff fails if any of them is dropped.
export default function CompactLab() {
  const [preserved, setPreserved] = useState(facts.slice(0, 4));
  const complete = facts.slice(0, 4).every((f) => preserved.includes(f));
  return (
    <LabFrame
      id="compact"
      title="Compaction fact checklist"
      label={CONTEXT_LABEL}
      intro="Select facts to retain in the handoff. Critical facts are run ID, branch, test outcome and pending approval."
    >
      {facts.map((fact) => (
        <Toggle
          key={fact}
          label={fact}
          checked={preserved.includes(fact)}
          onChange={(on) =>
            setPreserved((old) => (on ? [...old, fact] : old.filter((f) => f !== fact)))
          }
        />
      ))}
      <div className="well mt-4">
        <strong>Handoff summary</strong>
        <ul className="list-disc pl-5">
          {preserved.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <Status>{complete ? 'All required facts retained' : 'Critical information was lost.'}</Status>
      </div>
    </LabFrame>
  );
}

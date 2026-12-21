import { useId, useState } from 'react';
import { productionLabel } from './_runtime';
import { Actions, LabFrame, Status } from './ui';

const answers: Record<string, string> = {
  A: 'Standard products may be returned within 30 days.',
  B: 'All products may be returned anytime.',
};

export default function JudgeLab() {
  const [position, setPosition] = useState(false);
  const [grade, setGrade] = useState<string | null>(null);
  const group = useId();
  return (
    <LabFrame
      id="judge"
      title="Blind pairwise grade"
      label={productionLabel}
      intro="Task: report the supported return window. Source: standard returns within 30 days."
    >
      <div className="grid grid-cols-2 gap-3">
        {(position ? ['B', 'A'] : ['A', 'B']).map((letter, i) => (
          <div className="well" key={letter}>
            <p>Position {i + 1}</p>
            <p>{answers[letter]}</p>
            <label className="block mt-2">
              <input
                type="radio"
                name={group}
                checked={grade === letter}
                onChange={() => setGrade(letter)}
              />{' '}
              Prefer this answer
            </label>
          </div>
        ))}
      </div>
      <Actions>
        <button
          className="button"
          onClick={() => {
            setPosition((p) => !p);
            setGrade(null);
          }}
        >
          Swap order
        </button>
      </Actions>
      <Status>
        {grade === null
          ? 'Choose an answer to see feedback.'
          : grade === 'A'
            ? 'Supported answer chosen'
            : 'Unsupported claim chosen'}
      </Status>
    </LabFrame>
  );
}

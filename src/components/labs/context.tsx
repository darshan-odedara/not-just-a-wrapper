import { useState } from 'react';
import { blocks, CONTEXT_LABEL } from './_context';
import { LabFrame, Slider, Status } from './ui';

// Required blocks plus the optional blocks you keep, plus the output reserve, must fit the limit.
export default function ContextBudgetLab() {
  const [limit, setLimit] = useState(4096);
  const [reserve, setReserve] = useState(1024);
  const [selected, setSelected] = useState(['Retrieved evidence', 'Recent history']);
  const used = blocks
    .filter((block) => block.required || selected.includes(block.name))
    .reduce((sum, block) => sum + block.tokens, 0);
  const total = used + reserve;
  return (
    <LabFrame id="context" title="Context budget allocator" label={CONTEXT_LABEL}>
      <Slider
        label="Context limit"
        value={limit}
        min={1024}
        max={8192}
        step={256}
        display={limit + ' tokens'}
        onChange={setLimit}
      />
      <Slider
        label="Output reserve"
        value={reserve}
        min={256}
        max={2048}
        step={128}
        display={reserve + ' tokens'}
        onChange={setReserve}
      />
      <div className="mt-4">
        {blocks.map((block) => (
          <label
            className="flex items-center justify-between gap-2 p-2 border-b border-[var(--color-rule)]"
            key={block.name}
          >
            <span>
              <input
                type="checkbox"
                className="mr-2"
                checked={block.required || selected.includes(block.name)}
                disabled={block.required}
                onChange={(e) =>
                  setSelected((old) =>
                    e.target.checked
                      ? [...old, block.name]
                      : old.filter((name) => name !== block.name),
                  )
                }
              />
              {block.name}
              {block.required ? ' (required)' : ''}
            </span>
            <span className="mono">{block.tokens}</span>
          </label>
        ))}
      </div>
      <Status className="mono">
        {total} of {limit} tokens.{' '}
        {total > limit ? 'Over budget by ' + (total - limit) : 'Headroom: ' + (limit - total)}
      </Status>
      <div className="progress-track mt-3">
        <span
          style={{
            width: Math.min(100, (total / limit) * 100) + '%',
            background: total > limit ? 'var(--color-signal-deep)' : 'var(--color-accent-text)',
          }}
        />
      </div>
    </LabFrame>
  );
}

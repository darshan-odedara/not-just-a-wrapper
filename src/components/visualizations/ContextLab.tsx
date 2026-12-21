import { useState } from 'react';
const blocks = [
  { name: 'Trusted instructions', tokens: 700, required: true },
  { name: 'Current task', tokens: 100, required: true },
  { name: 'Tool schemas', tokens: 900, required: true },
  { name: 'Retrieved evidence', tokens: 1100, required: false },
  { name: 'Recent history', tokens: 700, required: false },
  { name: 'Old conversation', tokens: 1300, required: false },
];
const facts = [
  'Run ID R-7',
  'Branch feature/a',
  'Tests failed',
  'Approval pending',
  'Old repeated logs',
];
export default function ContextLab({ kind }: { kind: string }) {
  const [limit, setLimit] = useState(4096),
    [reserve, setReserve] = useState(1024),
    [selected, setSelected] = useState(['Retrieved evidence', 'Recent history']);
  const [preserved, setPreserved] = useState(facts.slice(0, 4)),
    [skillCount, setSkillCount] = useState(3);
  const [tenant, setTenant] = useState('A'),
    [requestedTenant, setRequestedTenant] = useState('A');
  const [samePrefix, setSamePrefix] = useState(true),
    [sameQuestion, setSameQuestion] = useState(false),
    [samePolicy, setSamePolicy] = useState(true);
  const [recall, setRecall] = useState(75),
    [generation, setGeneration] = useState(85);
  const used = blocks
    .filter((block) => block.required || selected.includes(block.name))
    .reduce((sum, block) => sum + block.tokens, 0);
  return (
    <section className="figure">
      <div className="eyebrow">Interactive lab with a synthetic fixture</div>
      {kind === 'compact' ? (
        <>
          <h2 className="section-title mt-2">Compaction fact checklist</h2>
          <p className="muted">
            Select facts to retain in the handoff. Critical facts are run ID, branch, test outcome
            and pending approval.
          </p>
          {facts.map((fact) => (
            <label key={fact} className="flex gap-2 mt-3">
              <input
                type="checkbox"
                checked={preserved.includes(fact)}
                onChange={(e) =>
                  setPreserved((old) =>
                    e.target.checked ? [...old, fact] : old.filter((f) => f !== fact),
                  )
                }
              />
              {fact}
            </label>
          ))}
          <div className="card mt-4">
            <strong>Handoff summary</strong>
            <ul className="list-disc pl-5">
              {preserved.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            <p role="status">
              {facts.slice(0, 4).every((f) => preserved.includes(f))
                ? 'All required facts retained'
                : 'Critical information was lost.'}
            </p>
          </div>
        </>
      ) : kind === 'skills' ? (
        <>
          <h2 className="section-title mt-2">Skill disclosure budget</h2>
          <p className="muted">
            100 skills, 40 metadata tokens each, 1,500 tokens of detailed instructions per activated
            skill.
          </p>
          <label className="block mt-3">
            Activated skills: {skillCount}
            <input
              type="range"
              min={0}
              max={100}
              value={skillCount}
              onChange={(e) => setSkillCount(Number(e.target.value))}
            />
          </label>
          <p className="mono mt-4">
            {4000 + 1500 * skillCount} tokens with disclosure / 154000 tokens with all detail
          </p>
          <div className="progress-track mt-3">
            <span style={{ width: (4000 + 1500 * skillCount) / 1540 + '%' }} />
          </div>
        </>
      ) : kind === 'isolation' ? (
        <>
          <h2 className="section-title mt-2">Scoped worker</h2>
          <label className="block mt-3">
            Worker tenant
            <select
              className="field mt-1"
              value={tenant}
              onChange={(e) => setTenant(e.target.value)}
            >
              <option>A</option>
              <option>B</option>
            </select>
          </label>
          <label className="block mt-3">
            Requested document tenant
            <select
              className="field mt-1"
              value={requestedTenant}
              onChange={(e) => setRequestedTenant(e.target.value)}
            >
              <option>A</option>
              <option>B</option>
            </select>
          </label>
          <div className="card mt-3">
            <p className="mono">
              Coordinator → worker (scope {tenant}) → document {requestedTenant}
            </p>
            <p role="status" className="font-bold mt-2">
              {tenant === requestedTenant
                ? 'Allowed: scoped document returned'
                : 'Denied: cross-tenant request'}
            </p>
          </div>
        </>
      ) : kind === 'cache' ? (
        <>
          <h2 className="section-title mt-2">Cache key inspector</h2>
          {[
            [samePrefix, setSamePrefix, 'Stable prompt prefix'],
            [sameQuestion, setSameQuestion, 'Same request content'],
            [samePolicy, setSamePolicy, 'Same policy version'],
          ].map(([checked, change, label]) => (
            <label key={String(label)} className="flex gap-2 mt-3">
              <input
                type="checkbox"
                checked={Boolean(checked)}
                onChange={(e) => (change as (value: boolean) => void)(e.target.checked)}
              />
              {String(label)}
            </label>
          ))}
          <div className="card mt-4">
            <p>
              Prefix computation: <strong>{samePrefix ? 'eligible for reuse' : 'miss'}</strong>
            </p>
            <p>
              Versioned response:{' '}
              <strong>{samePrefix && sameQuestion && samePolicy ? 'hit' : 'miss'}</strong>
            </p>
            <p className="muted">
              Provider cache lifetime and tenant partitioning remain separate constraints.
            </p>
          </div>
        </>
      ) : kind === 'eval' ? (
        <>
          <h2 className="section-title mt-2">Context quality ablation</h2>
          <p className="muted">
            Simplified model assumes answer success requires retrieved evidence and then correct
            generation.
          </p>
          <label className="block mt-3">
            Evidence recall: {recall}%
            <input
              type="range"
              min={0}
              max={100}
              value={recall}
              onChange={(e) => setRecall(Number(e.target.value))}
            />
          </label>
          <label className="block mt-3">
            Conditional generation success: {generation}%
            <input
              type="range"
              min={0}
              max={100}
              value={generation}
              onChange={(e) => setGeneration(Number(e.target.value))}
            />
          </label>
          <p className="mono mt-4">
            Expected total success: {((recall * generation) / 100).toFixed(1)}%
          </p>
          <div className="progress-track mt-3">
            <span style={{ width: (recall * generation) / 100 + '%' }} />
          </div>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">Context budget allocator</h2>
          <label className="block mt-3">
            Context limit: {limit} tokens
            <input
              type="range"
              min={1024}
              max={8192}
              step={256}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            />
          </label>
          <label className="block mt-3">
            Output reserve: {reserve} tokens
            <input
              type="range"
              min={256}
              max={2048}
              step={128}
              value={reserve}
              onChange={(e) => setReserve(Number(e.target.value))}
            />
          </label>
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
          <p role="status" className="mono mt-3">
            {used + reserve} / {limit} tokens ·{' '}
            {used + reserve > limit
              ? 'Over budget by ' + (used + reserve - limit)
              : 'Headroom: ' + (limit - used - reserve)}
          </p>
          <div className="progress-track mt-3">
            <span
              style={{
                width: Math.min(100, ((used + reserve) / limit) * 100) + '%',
                background: used + reserve > limit ? 'var(--color-signal-deep)' : 'var(--color-accent-text)',
              }}
            />
          </div>
        </>
      )}
    </section>
  );
}

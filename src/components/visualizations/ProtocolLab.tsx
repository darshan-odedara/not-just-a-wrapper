import { useState } from 'react';
export default function ProtocolLab({ kind }: { kind: string }) {
  const [modern, setModern] = useState(true),
    [supported, setSupported] = useState(true),
    [step, setStep] = useState(0);
  const [audience, setAudience] = useState('docs-api'),
    [scope, setScope] = useState('read'),
    [expiry, setExpiry] = useState(false),
    [issuer, setIssuer] = useState('trusted-idp');
  const [duplicate, setDuplicate] = useState(true),
    [approve, setApprove] = useState(false),
    [events, setEvents] = useState(0);
  const timeline = modern
    ? [
        'Host prepares scoped request',
        'Client sends per-request metadata',
        'Server validates version and capability',
        'Host invokes approved tool',
        'Server returns typed result',
      ]
    : [
        'Client sends initialize',
        'Server returns negotiated capabilities',
        'Client sends initialized notification',
        'Client sends tool call',
        'Server returns result',
      ];
  const authorized =
    audience === 'docs-api' && scope === 'read' && !expiry && issuer === 'trusted-idp';
  const [transport, setTransport] = useState('http');
  return (
    <section className="figure">
      <div className="eyebrow">Interactive lab · synthetic protocol fixture</div>
      {kind === 'auth' ? (
        <>
          <h2 className="section-title mt-2">Authorization claim inspector</h2>
          <p className="muted">
            Assume signature verification succeeded. These controls demonstrate additional
            resource-specific claim checks.
          </p>
          <label className="block mt-3">
            Issuer
            <select
              className="field mt-1"
              value={issuer}
              onChange={(e) => setIssuer(e.target.value)}
            >
              <option>trusted-idp</option>
              <option>unknown-idp</option>
            </select>
          </label>
          <label className="block mt-3">
            Audience
            <select
              className="field mt-1"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option>docs-api</option>
              <option>other-api</option>
            </select>
          </label>
          <label className="block mt-3">
            Scope
            <select className="field mt-1" value={scope} onChange={(e) => setScope(e.target.value)}>
              <option>read</option>
              <option>profile</option>
            </select>
          </label>
          <label className="flex gap-2 mt-3">
            <input type="checkbox" checked={expiry} onChange={(e) => setExpiry(e.target.checked)} />
            Token expired
          </label>
          <div className="card mt-3">
            <p className="mono" role="status">
              {authorized ? 'ALLOW read docs-api' : 'DENY: claim mismatch or expiry'}
            </p>
          </div>
        </>
      ) : kind === 'webhook' ? (
        <>
          <h2 className="section-title mt-2">Bounded action and duplicate delivery</h2>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={approve}
              onChange={(e) => {
                setApprove(e.target.checked);
                setEvents(0);
              }}
            />
            Exact synthetic action approved
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={duplicate}
              onChange={(e) => {
                setDuplicate(e.target.checked);
                setEvents(0);
              }}
            />
            Deduplicate operation ID
          </label>
          <button className="button primary mt-4" onClick={() => setEvents((n) => n + 1)}>
            Deliver action event
          </button>
          <button className="button ml-2" onClick={() => setEvents(0)}>
            Reset
          </button>
          <p role="status" className="mono mt-4">
            Events: {events} · Effects: {approve ? (duplicate ? Math.min(1, events) : events) : 0}
          </p>
          <p className="muted">
            {!approve
              ? 'Action denied by host policy'
              : duplicate
                ? 'Repeated logical operation ID reconciled'
                : 'Each delivery may repeat the effect'}
          </p>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">MCP revision and message sequence</h2>
          <p className="muted">
            Compare modern 2026-07-28 per-request metadata with legacy handshake-based revisions.
          </p>
          <label className="block mt-3">
            Revision
            <select
              className="field mt-1"
              value={modern ? 'modern' : 'legacy'}
              onChange={(e) => {
                setModern(e.target.value === 'modern');
                setStep(0);
              }}
            >
              <option value="modern">2026-07-28 · modern</option>
              <option value="legacy">2025-11-25 · legacy</option>
            </select>
          </label>
          <label className="block mt-3">
            Transport
            <select
              className="field mt-1"
              value={transport}
              onChange={(e) => setTransport(e.target.value)}
            >
              <option value="http">Streamable HTTP</option>
              <option value="stdio">stdio</option>
            </select>
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={supported}
              onChange={(e) => {
                setSupported(e.target.checked);
                setStep(0);
              }}
            />
            Server supports requested revision
          </label>
          <ol className="grid gap-2 mt-4">
            {timeline.map((item, i) => (
              <li
                key={i}
                className={
                  'p-3 border rounded border-[var(--line)] ' +
                  (i === step ? 'bg-[var(--tint)]' : 'muted')
                }
              >
                {i + 1}. {item}
                {!supported && i === 2 ? ' — unsupported revision' : ''}
              </li>
            ))}
          </ol>
          <p role="status" className="mono mt-3">
            {!supported && step >= 2
              ? 'Incompatible version; invocation blocked'
              : transport === 'http'
                ? 'HTTP message framing'
                : 'Newline-delimited JSON-RPC'}
          </p>
          <div className="flex gap-2 mt-3">
            <button
              className="button primary"
              disabled={step >= timeline.length - 1 || (!supported && step >= 2)}
              onClick={() => setStep((s) => s + 1)}
            >
              Next message
            </button>
            <button className="button" onClick={() => setStep(0)}>
              Reset
            </button>
          </div>
        </>
      )}
    </section>
  );
}

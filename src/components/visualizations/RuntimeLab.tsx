import { useMemo, useState } from 'react';
import { workflowFixtures } from './workflowFixtures';
const durabilityStages = [
  'Queued',
  'Leased',
  'Intent recorded',
  'Remote ticket created',
  'Result persisted',
  'Completed',
];
export default function RuntimeLab({ kind, lessonId }: { kind: string; lessonId?: string }) {
  const [step, setStep] = useState(0);
  const [crash, setCrash] = useState(3),
    [idempotent, setIdempotent] = useState(true),
    [reconcile, setReconcile] = useState(true);
  const [authorized, setAuthorized] = useState(true),
    [approved, setApproved] = useState(false),
    [edited, setEdited] = useState(false);
  const [budget, setBudget] = useState(5),
    [failure, setFailure] = useState(false),
    [cancel, setCancel] = useState(false),
    [stale, setStale] = useState(true);
  const durable = useMemo(() => {
    const log: string[] = [];
    let tickets = 0;
    let state = 'queued';
    let persisted = false;
    for (let i = 0; i < durabilityStages.length; i++) {
      state = durabilityStages[i].toLowerCase();
      log.push(durabilityStages[i]);
      if (i === 3) tickets++;
      if (i === 4) persisted = true;
      if (i === crash && i < 5) {
        log.push('Worker crashes; lease expires');
        log.push('Replacement worker acquires lease');
        if (i === 3) {
          if (idempotent || reconcile) {
            log.push('Operation key resolves existing ticket');
          } else {
            tickets++;
            log.push('Remote create repeated: duplicate ticket');
          }
        } else if (i < 3) {
          if (i < 2) log.push('Replacement records intent');
          tickets++;
          log.push('Replacement creates remote ticket');
        }
        if (i < 4) {
          persisted = true;
          log.push('Result persisted on recovery');
        }
        log.push('Completed');
        state = 'completed';
        return { log, tickets, state, persisted };
      }
    }
    return { log, tickets, state, persisted };
  }, [crash, idempotent, reconcile]);
  const fixture = lessonId ? workflowFixtures[lessonId] : undefined;
  const workflow = fixture?.stages ?? [
    'Queued',
    'Model proposal',
    'Policy and argument validation',
    'Tool execution',
    'Persist outcome',
    'Completed',
  ];
  const max = kind === 'durable' ? durable.log.length - 1 : workflow.length - 1;
  const visible = kind === 'durable' ? durable.log : workflow;
  const done = step === max;
  const blocked =
    cancel ||
    (!authorized && step >= 2) ||
    (failure && step >= 3) ||
    (!done && step >= budget && kind === 'workflow');
  const approvalValid = approved && !edited && authorized;
  const [epoch, setEpoch] = useState(1);
  const [snapshot, setSnapshot] = useState(1);
  const [duplicate, setDuplicate] = useState(true);
  const events = ['Queued', 'Intent recorded', 'Ticket T-7 recorded', 'Completed'];
  const deliveries = duplicate ? [1, 2, 3, 3, 4] : [1, 2, 3, 4];
  const applied = deliveries
    .slice(0, step)
    .reduce((version, seq) => (seq === version + 1 ? seq : version), snapshot);
  return (
    <section className="figure">
      <div className="eyebrow">Interactive lab with a deterministic runtime</div>
      {kind === 'durable' ? (
        <>
          <h2 className="section-title mt-2">Crash recovery and remote effects</h2>
          <p className="muted">
            Synthetic ticket service. Set a crash boundary and protections, then replay the
            transaction and recovery.
          </p>
          <label className="block mt-3">
            Crash after
            <select
              className="field mt-1"
              value={crash}
              onChange={(e) => {
                setCrash(Number(e.target.value));
                setStep(0);
              }}
            >
              {durabilityStages.map((stage, i) => (
                <option key={stage} value={i}>
                  {i === 5 ? 'No crash' : stage}
                </option>
              ))}
            </select>
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={idempotent}
              onChange={(e) => {
                setIdempotent(e.target.checked);
                setStep(0);
              }}
            />
            Remote service supports idempotency key
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={reconcile}
              onChange={(e) => {
                setReconcile(e.target.checked);
                setStep(0);
              }}
            />
            Recover by operation-key lookup
          </label>
          <ol className="grid gap-2 mt-4">
            {visible.map((event, i) => (
              <li
                key={i}
                className={
                  'p-2 rounded border border-[var(--color-rule)] ' +
                  (i <= step ? 'bg-[var(--color-accent-tint)]' : 'opacity-50')
                }
              >
                {i + 1}. {event}
              </li>
            ))}
          </ol>
          <p className="mono mt-3">Current event: {visible[step]}</p>
          {done && (
            <p role="status" className="font-bold mt-3">
              {durable.tickets} remote ticket(s) ·{' '}
              {durable.persisted ? 'Result persisted' : 'Result missing'}
            </p>
          )}
          <div className="flex gap-2 mt-3">
            <button
              className="button primary"
              disabled={done}
              onClick={() => setStep((s) => s + 1)}
            >
              Next event
            </button>
            <button className="button" onClick={() => setStep(0)}>
              Reset
            </button>
          </div>
        </>
      ) : kind === 'approval' || kind === 'policy' ? (
        <>
          <h2 className="section-title mt-2">
            {kind === 'approval' ? 'Action-bound approval' : 'Policy decision'}
          </h2>
          <p className="muted">
            Proposed action: create synthetic ticket T-7. The host verifies policy and exact action
            before execution.
          </p>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
            />
            Caller has resource permission
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={approved}
              onChange={(e) => {
                setApproved(e.target.checked);
                setEdited(false);
              }}
            />
            Approval granted for payload H1
          </label>
          <label className="flex gap-2 mt-3">
            <input type="checkbox" checked={edited} onChange={(e) => setEdited(e.target.checked)} />
            Edit payload after approval (H2)
          </label>
          <p className="card mt-4 mono" role="status">
            {approvalValid
              ? 'ALLOW: exact action approved'
              : !authorized
                ? 'DENY: missing resource authority'
                : edited
                  ? 'DENY: stale approval hash'
                  : 'WAITING: approval required'}
          </p>
        </>
      ) : kind === 'replay' ? (
        <>
          <h2 className="section-title mt-2">Restore a snapshot and replay events</h2>
          <p>
            One ticket already exists. Replay only updates the local view. Each delivery carries its
            original sequence number.
          </p>
          <label className="block mt-3">
            Snapshot version
            <select
              className="field"
              value={snapshot}
              onChange={(e) => {
                setSnapshot(Number(e.target.value));
                setStep(0);
              }}
            >
              {events.map((name, i) => (
                <option key={name} value={i + 1}>
                  {i + 1} · {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block mt-3">
            <input
              type="checkbox"
              checked={duplicate}
              onChange={(e) => {
                setDuplicate(e.target.checked);
                setStep(0);
              }}
            />{' '}
            Deliver event 3 twice
          </label>
          <p className="mono mt-3">Delivery order · {deliveries.join(' → ')}</p>
          <p role="status" className="card mt-3">
            {step === 0
              ? 'Snapshot loaded'
              : 'Event ' +
                deliveries[step - 1] +
                (deliveries[step - 1] <= snapshot || deliveries[step - 1] === deliveries[step - 2]
                  ? ' skipped'
                  : ' applied')}
            {' · '}v{applied} · {events[applied - 1]} · 0 new remote calls
          </p>
          <button
            className="button primary mt-3"
            disabled={step === deliveries.length}
            onClick={() => setStep((s) => s + 1)}
          >
            Next delivery
          </button>
          <button className="button ml-2" onClick={() => setStep(0)}>
            Reset
          </button>
        </>
      ) : kind === 'lease' ? (
        <>
          <h2 className="section-title mt-2">Lease ownership and fencing</h2>
          <p className="muted">Workers must commit only with the current ownership epoch.</p>
          <button className="button primary mt-4" onClick={() => setEpoch((n) => n + 1)}>
            Expire lease and reassign
          </button>
          <label className="flex gap-2 mt-4">
            <input type="checkbox" checked={stale} onChange={(e) => setStale(e.target.checked)} />
            Attempt commit using initial epoch 1
          </label>
          <div className="card mt-3">
            <p className="mono">
              Stored epoch {epoch} · proposed {stale ? 1 : epoch}
            </p>
            <p role="status">
              {stale && epoch !== 1 ? 'Rejected: stale writer' : 'Accepted: matching version'}
            </p>
          </div>
        </>
      ) : (
        <>
          <h2 className="section-title mt-2">
            {fixture?.title ?? 'Bounded execution state machine'}
          </h2>
          {fixture && <p className="muted mt-2">{fixture.context}</p>}
          <label className="block mt-3">
            Transition budget (initial state is free): {budget}
            <input
              type="range"
              min={1}
              max={8}
              value={budget}
              onChange={(e) => {
                setBudget(Number(e.target.value));
                setStep(0);
                setCancel(false);
              }}
            />
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={authorized}
              onChange={(e) => {
                setAuthorized(e.target.checked);
                setStep(0);
              }}
            />
            Tool proposal authorized
          </label>
          <label className="flex gap-2 mt-3">
            <input
              type="checkbox"
              checked={failure}
              onChange={(e) => {
                setFailure(e.target.checked);
                setStep(0);
              }}
            />
            Inject tool error
          </label>
          <ol className="grid gap-2 mt-4">
            {workflow.map((stage, i) => (
              <li
                className={
                  'p-3 rounded border border-[var(--color-rule)] ' +
                  (i === step ? 'bg-[var(--color-accent-tint)]' : 'muted')
                }
                key={stage}
              >
                {i + 1}. {stage}
              </li>
            ))}
          </ol>
          <p role="status" className="mono mt-3">
            {cancel
              ? 'Cancelled'
              : !authorized && step >= 2
                ? 'Denied by policy'
                : failure && step >= 3
                  ? 'Tool error'
                  : !done && step >= budget
                    ? 'Budget exhausted'
                    : workflow[step]}
          </p>
          <div className="flex gap-2 mt-3">
            <button
              className="button primary"
              disabled={blocked || done}
              onClick={() => setStep((s) => s + 1)}
            >
              Next state
            </button>
            <button className="button" disabled={blocked || done} onClick={() => setCancel(true)}>
              Cancel
            </button>
            <button
              className="button"
              onClick={() => {
                setStep(0);
                setCancel(false);
              }}
            >
              Reset
            </button>
          </div>
        </>
      )}
    </section>
  );
}

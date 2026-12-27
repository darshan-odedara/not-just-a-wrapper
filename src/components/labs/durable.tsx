import { useMemo, useState } from 'react';
import { runtimeLabel } from './_runtime';
import { Actions, LabFrame, Status, Toggle } from './ui';

const durabilityStages = [
  'Queued',
  'Leased',
  'Intent recorded',
  'Remote ticket created',
  'Result persisted',
  'Completed',
];

// Replays one transaction with a crash at a chosen boundary and counts remote tickets.
function simulate(crash: number, idempotent: boolean, reconcile: boolean) {
  let intent = false;
  const log: {
    label: string;
    tickets: number;
    persisted: boolean;
    intent: boolean;
    crashed: boolean;
  }[] = [];
  const record = (label: string, crashed = false) =>
    log.push({ label, tickets, persisted, intent, crashed });
  let tickets = 0;
  let persisted = false;
  for (let i = 0; i < durabilityStages.length; i++) {
    if (i === 2) intent = true;
    if (i === 3) tickets++;
    if (i === 4) persisted = true;
    record(durabilityStages[i]);
    if (i === crash && i < 5) {
      record('Worker crashes and the lease expires', true);
      record('Replacement worker acquires lease');
      if (i === 3) {
        if (reconcile) {
          record('Lookup by operation key finds the existing ticket');
        } else if (idempotent) {
          record('Repeat with the same key returns the existing ticket');
        } else {
          tickets++;
          record('Remote create repeated: duplicate ticket');
        }
      } else if (i < 3) {
        if (i < 2) {
          intent = true;
          record('Replacement records intent');
        }
        tickets++;
        record('Replacement creates remote ticket');
      }
      if (i < 4) {
        persisted = true;
        record('Result persisted on recovery');
      }
      record('Completed');
      return { log, tickets, persisted };
    }
  }
  return { log, tickets, persisted };
}

export default function DurableLab() {
  const [step, setStep] = useState(0);
  const [crash, setCrash] = useState(3);
  const [idempotent, setIdempotent] = useState(true);
  const [reconcile, setReconcile] = useState(true);
  const durable = useMemo(
    () => simulate(crash, idempotent, reconcile),
    [crash, idempotent, reconcile],
  );
  const done = step === durable.log.length - 1;
  const current = durable.log[step];
  const local = current.persisted
    ? 'Receipt saved'
    : current.intent
      ? 'Intention saved, no receipt'
      : 'No intention saved';
  const remote = ['No ticket', 'One ticket', 'Two tickets'][current.tickets];
  return (
    <LabFrame
      id="durable"
      title="Crash recovery and remote effects"
      label={runtimeLabel}
      intro="Synthetic ticket service. Set a crash boundary and protections, then replay the transaction and recovery."
    >
      <label className="block">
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
      <Toggle
        label="Remote service supports idempotency key"
        checked={idempotent}
        onChange={(on) => {
          setIdempotent(on);
          setStep(0);
        }}
      />
      <Toggle
        label="Recover by operation-key lookup"
        checked={reconcile}
        onChange={(on) => {
          setReconcile(on);
          setStep(0);
        }}
      />
      <p>
        Predict the number of tickets before advancing. Here a lookup sees every committed ticket
        immediately. A real service may take time to show a new ticket.
      </p>
      <ol className="list-decimal pl-6">
        {durable.log.slice(0, step + 1).map((event, index) => (
          <li key={index}>{event.label}</li>
        ))}
      </ol>
      <div aria-live="polite">
        <p className="mono">Current event: {current.label}</p>
        <dl className="grid grid-cols-2 gap-3 my-4">
          <div>
            <dt className="font-bold">Shop record</dt>
            <dd>{local}</dd>
          </div>
          <div>
            <dt className="font-bold">Support service</dt>
            <dd>{remote}</dd>
          </div>
        </dl>
        {current.crashed && (
          <p>
            The replacement sees only the shop record. Is there enough evidence to safely send
            another request?
          </p>
        )}
      </div>
      {done && (
        <Status className="font-bold">
          {durable.tickets} remote {durable.tickets === 1 ? 'ticket' : 'tickets'},{' '}
          {durable.persisted ? 'result persisted' : 'result missing'}
        </Status>
      )}
      <Actions>
        <button className="button primary" disabled={done} onClick={() => setStep((s) => s + 1)}>
          Next event
        </button>
        <button className="button" onClick={() => setStep(0)}>
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

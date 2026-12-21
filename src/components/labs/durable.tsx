import { useMemo, useState } from 'react';
import { runtimeLabel } from './_runtime';
import { Actions, LabFrame, Status, Steps, Toggle } from './ui';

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
  const log: string[] = [];
  let tickets = 0;
  let persisted = false;
  for (let i = 0; i < durabilityStages.length; i++) {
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
  const durable = useMemo(() => simulate(crash, idempotent, reconcile), [crash, idempotent, reconcile]);
  const done = step === durable.log.length - 1;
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
      <Steps items={durable.log} current={step} />
      <p className="mono">Current event: {durable.log[step]}</p>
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

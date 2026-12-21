import { useState } from 'react';
import { runtimeLabel } from './_runtime';
import { Actions, LabFrame, Status, Toggle } from './ui';

const events = ['Queued', 'Intent recorded', 'Ticket T-7 recorded', 'Completed'];

export default function ReplayLab() {
  const [step, setStep] = useState(0);
  const [snapshot, setSnapshot] = useState(1);
  const [duplicate, setDuplicate] = useState(true);
  const deliveries = duplicate ? [1, 2, 3, 3, 4] : [1, 2, 3, 4];
  // A delivery applies only if it is the next sequence number after the current version.
  const applied = deliveries
    .slice(0, step)
    .reduce((version, seq) => (seq === version + 1 ? seq : version), snapshot);
  const last = deliveries[step - 1];
  const action =
    step === 0
      ? 'Snapshot loaded'
      : 'Event ' + last + (last <= snapshot || last === deliveries[step - 2] ? ' skipped' : ' applied');
  return (
    <LabFrame
      id="replay"
      title="Restore a snapshot and replay events"
      label={runtimeLabel}
      intro="One ticket already exists. Replay only updates the local view. Each delivery carries its original sequence number."
    >
      <label className="block">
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
              {i + 1}: {name}
            </option>
          ))}
        </select>
      </label>
      <Toggle
        label="Deliver event 3 twice"
        checked={duplicate}
        onChange={(on) => {
          setDuplicate(on);
          setStep(0);
        }}
      />
      <p className="mono">Delivery order: {deliveries.join(' → ')}</p>
      <Status>
        {action}, now at v{applied} ({events[applied - 1]}), 0 new remote calls
      </Status>
      <Actions>
        <button
          className="button primary"
          disabled={step === deliveries.length}
          onClick={() => setStep((s) => s + 1)}
        >
          Next delivery
        </button>
        <button className="button" onClick={() => setStep(0)}>
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

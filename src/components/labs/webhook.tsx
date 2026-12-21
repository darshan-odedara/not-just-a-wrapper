import { useState } from 'react';
import { Actions, LabFrame, Status, Toggle } from './ui';

// Without approval nothing happens; with deduplication repeated deliveries cause one effect.
export default function WebhookLab() {
  const [approve, setApprove] = useState(false);
  const [duplicate, setDuplicate] = useState(true);
  const [events, setEvents] = useState(0);
  const effects = approve ? (duplicate ? Math.min(1, events) : events) : 0;
  return (
    <LabFrame
      id="webhook"
      title="Bounded action and duplicate delivery"
      label="Interactive lab with a synthetic protocol fixture"
    >
      <Toggle
        label="Exact synthetic action approved"
        checked={approve}
        onChange={(on) => {
          setApprove(on);
          setEvents(0);
        }}
      />
      <Toggle
        label="Deduplicate operation ID"
        checked={duplicate}
        onChange={(on) => {
          setDuplicate(on);
          setEvents(0);
        }}
      />
      <Actions>
        <button className="button primary" onClick={() => setEvents((n) => n + 1)}>
          Deliver action event
        </button>
        <button className="button" onClick={() => setEvents(0)}>
          Reset
        </button>
      </Actions>
      <Status className="mono">
        Events: {events}, effects: {effects}
      </Status>
      <p className="muted">
        {!approve
          ? 'Action denied by host policy'
          : duplicate
            ? 'Repeated logical operation ID reconciled'
            : 'Each delivery may repeat the effect'}
      </p>
    </LabFrame>
  );
}

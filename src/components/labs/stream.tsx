import { useState } from 'react';
import { Actions, LabFrame, Status, Steps, Toggle } from './ui';

const timeline = ['request accepted', 'delta: Hel', 'delta: lo', 'completed'];

export default function StreamLab() {
  const [events, setEvents] = useState(0),
    [disconnect, setDisconnect] = useState(false),
    [cancel, setCancel] = useState(false);
  const status = cancel
    ? 'cancelled'
    : disconnect && events >= 2
      ? 'interrupted'
      : events === 4
        ? 'completed'
        : 'streaming';
  const stopped = cancel || status === 'interrupted' || status === 'completed';
  return (
    <LabFrame
      id="stream"
      title="Streaming event inspector"
      label="Interactive lab with a synthetic fixture"
    >
      <Toggle
        label="Disconnect after first delta"
        checked={disconnect}
        onChange={(on) => {
          setDisconnect(on);
          setEvents(0);
          setCancel(false);
        }}
      />
      <Steps
        current={events}
        items={timeline.map((item) => (
          <span key={item} className="mono">
            {item}
          </span>
        ))}
      />
      <p className="mt-3">
        Provisional text:{' '}
        <strong className="mono">{events >= 3 ? 'Hello' : events >= 2 ? 'Hel' : 'nothing yet'}</strong>
      </p>
      <Status className="mono">State: {events === 0 && !cancel ? 'pending' : status}</Status>
      <Actions>
        <button
          className="button primary"
          disabled={stopped}
          onClick={() => setEvents((e) => Math.min(4, e + 1))}
        >
          Next event
        </button>
        <button className="button" disabled={stopped} onClick={() => setCancel(true)}>
          Cancel work
        </button>
        <button
          className="button"
          onClick={() => {
            setEvents(0);
            setCancel(false);
          }}
        >
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

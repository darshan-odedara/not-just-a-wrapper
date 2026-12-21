import { useState } from 'react';
import { Actions, LabFrame, Status, Toggle } from './ui';

const stages = ['Ready', 'Working', 'Input required', 'Working', 'Completed'];
const actions = [
  'Send message M1',
  'Request clarification',
  'Send clarification M2',
  'Finish report',
];

// One A2A task moves through its states; cancel and completion are terminal, repeats are ignored.
export default function A2aLab() {
  const [step, setStep] = useState(0);
  const [supported, setSupported] = useState(true);
  const [canceled, setCanceled] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const terminal = canceled || step === 4;
  function reset() {
    setStep(0);
    setCanceled(false);
    setRepeat(false);
  }
  return (
    <LabFrame
      id="a2a"
      title="Report request and follow-up"
      label="Synthetic A2A 1.0 task"
      intro="The client requires streaming. This mock server accepts cancellation while work is pending. The client ignores repeated snapshots of the same task."
    >
      <Toggle
        label="Agent Card advertises streaming"
        checked={supported}
        onChange={(on) => {
          reset();
          setSupported(on);
        }}
      />
      <div className="well mt-3">
        <Status>
          {!supported
            ? 'Incompatible capability: no request sent'
            : (step ? 'T-6: ' : '') + (canceled ? 'Canceled' : stages[step])}
        </Status>
        <p>
          Client messages:{' '}
          {step === 0 ? 'None' : step < 3 ? 'M1 (report request)' : 'M1, M2 (scope clarified)'}
        </p>
        <p>Artifacts: {step === 4 ? 'A-2 (report)' : 'None'}</p>
        {repeat && <p>Duplicate status ignored. No new work requested.</p>}
      </div>
      <Actions>
        <button
          className="button primary"
          disabled={!supported || terminal}
          onClick={() => {
            setRepeat(false);
            setStep((s) => s + 1);
          }}
        >
          {terminal ? 'Task closed' : actions[step]}
        </button>
        <button className="button" disabled={!step} onClick={() => setRepeat(true)}>
          Repeat status
        </button>
        <button
          className="button"
          disabled={!step || terminal}
          onClick={() => {
            setRepeat(false);
            setCanceled(true);
          }}
        >
          Cancel task
        </button>
        <button className="button" onClick={reset}>
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

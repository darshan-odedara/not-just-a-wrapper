import { useState } from 'react';
import { workflowFixtures } from '../visualizations/workflowFixtures';
import type { LabProps } from '../../lib/lab-types';
import { runtimeLabel } from './_runtime';
import { Actions, LabFrame, Slider, Status, Steps, Toggle } from './ui';

const defaultStages = [
  'Queued',
  'Model proposal',
  'Policy and argument validation',
  'Tool execution',
  'Persist outcome',
  'Completed',
];

// A bounded state machine. Lessons with a fixture in workflowFixtures.ts get their own stages.
export default function WorkflowLab({ lessonId }: LabProps) {
  const fixture = lessonId ? workflowFixtures[lessonId] : undefined;
  const workflow = fixture?.stages ?? defaultStages;
  const [step, setStep] = useState(0);
  const [budget, setBudget] = useState(5);
  const [authorized, setAuthorized] = useState(true);
  const [failure, setFailure] = useState(false);
  const [cancel, setCancel] = useState(false);
  const done = step === workflow.length - 1;
  const blocked =
    cancel || (!authorized && step >= 2) || (failure && step >= 3) || (!done && step >= budget);
  return (
    <LabFrame
      id="workflow"
      title={fixture?.title ?? 'Bounded execution state machine'}
      label={runtimeLabel}
      intro={fixture?.context}
    >
      <Slider
        label="Transition budget (initial state is free)"
        value={budget}
        min={1}
        max={8}
        onChange={(v) => {
          setBudget(v);
          setStep(0);
          setCancel(false);
        }}
      />
      <Toggle
        label="Tool proposal authorized"
        checked={authorized}
        onChange={(on) => {
          setAuthorized(on);
          setStep(0);
        }}
      />
      <Toggle
        label="Inject tool error"
        checked={failure}
        onChange={(on) => {
          setFailure(on);
          setStep(0);
        }}
      />
      <Steps items={workflow} current={step} />
      <Status className="mono">
        {cancel
          ? 'Cancelled'
          : !authorized && step >= 2
            ? 'Denied by policy'
            : failure && step >= 3
              ? 'Tool error'
              : !done && step >= budget
                ? 'Budget exhausted'
                : workflow[step]}
      </Status>
      <Actions>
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
      </Actions>
    </LabFrame>
  );
}

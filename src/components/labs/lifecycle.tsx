import { Fragment, useEffect, useState } from 'react';
import { Actions, LabFrame, Steps } from './ui';

const families = [
  {
    name: 'Base',
    input: 'Token sequence',
    output: 'Next-token distribution',
    training: 'Pretraining',
    task: 'Language continuation',
  },
  {
    name: 'Instruction',
    input: 'Role-formatted messages',
    output: 'Generated response',
    training: 'Pretraining + instruction adaptation',
    task: 'Structured extraction',
  },
  {
    name: 'Reasoning',
    input: 'Task and configuration',
    output: 'Observable response and usage',
    training: 'Pretraining + task-specific post-training',
    task: 'Complex problem solving',
  },
  {
    name: 'Embedding',
    input: 'Text or supported media',
    output: 'Vector',
    training: 'Representation learning',
    task: 'Similarity retrieval',
  },
  {
    name: 'Multimodal',
    input: 'Image, audio or text',
    output: 'Model-supported output modality',
    training: 'Multimodal training',
    task: 'Image understanding',
  },
];

export default function LifecycleLab() {
  const [stage, setStage] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1),
    [model, setModel] = useState('Instruction');
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setStage((value) => {
          if (value >= 3) {
            setPlaying(false);
            return value;
          }
          return value + 1;
        }),
      1000 / speed,
    );
    return () => clearInterval(timer);
  }, [playing, speed]);
  const current = families.find((f) => f.name === model)!;
  return (
    <LabFrame
      id="lifecycle"
      title="Model family and lifecycle"
      label="Interactive lab with illustrative fixtures"
    >
      <label className="block">
        Model family
        <select
          className="field mt-1"
          value={model}
          onChange={(e) => {
            setModel(e.target.value);
            setStage(0);
            setPlaying(false);
          }}
        >
          {families.map((f) => (
            <option key={f.name}>{f.name}</option>
          ))}
        </select>
      </label>
      <Steps
        current={stage}
        items={[
          ['Training', current.training],
          ['Input', current.input],
          ['Inference output', current.output],
          ['Example application', current.task],
        ].map(([name, value]) => (
          <Fragment key={name}>
            <span className="block text-sm muted">{name}</span>
            <strong>{value}</strong>
          </Fragment>
        ))}
      />
      <Actions>
        <button className="button" disabled={stage === 3} onClick={() => setPlaying((v) => !v)}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button className="button" disabled={stage === 3} onClick={() => setStage((s) => s + 1)}>
          Step
        </button>
        <button
          className="button"
          onClick={() => {
            setStage(0);
            setPlaying(false);
          }}
        >
          Reset
        </button>
        <label className="inline-flex items-center gap-1.5 text-sm">
          <span>Speed</span>
          <select
            className="field !w-auto !py-1 !px-2"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
          </select>
        </label>
      </Actions>
    </LabFrame>
  );
}

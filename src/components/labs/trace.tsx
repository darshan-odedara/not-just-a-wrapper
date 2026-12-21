import { useState } from 'react';
import { productionLabel } from './_runtime';
import { LabFrame, Slider, Toggle } from './ui';

export default function TraceLab() {
  const [queue, setQueue] = useState(150);
  const [model, setModel] = useState(900);
  const [tool, setTool] = useState(400);
  const [parallel, setParallel] = useState(false);
  const total = queue + model + tool + 1;
  const spans: [string, number, number][] = [
    ['Queue', 0, queue],
    ['Model', queue, model],
    ['Tool', parallel ? queue : queue + model, tool],
  ];
  return (
    <LabFrame id="trace" title="Trace waterfall" label={productionLabel}>
      <Slider
        label="Queue duration (ms)"
        value={queue}
        min={0}
        max={1000}
        step={50}
        onChange={setQueue}
      />
      <Slider
        label="Model duration (ms)"
        value={model}
        min={100}
        max={2000}
        step={100}
        onChange={setModel}
      />
      <Slider
        label="Tool duration (ms)"
        value={tool}
        min={0}
        max={1000}
        step={50}
        onChange={setTool}
      />
      <Toggle label="Model and tool spans overlap" checked={parallel} onChange={setParallel} />
      <div className="space-y-3">
        {spans.map(([name, start, duration]) => (
          <div key={name} className="grid grid-cols-[60px_1fr] gap-2">
            <span>{name}</span>
            <div className="progress-track !h-5 relative">
              <span
                style={{
                  marginLeft: (100 * start) / total + '%',
                  width: (100 * duration) / total + '%',
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mono">
        Critical path: {queue + (parallel ? Math.max(model, tool) : model + tool)} ms
      </p>
    </LabFrame>
  );
}

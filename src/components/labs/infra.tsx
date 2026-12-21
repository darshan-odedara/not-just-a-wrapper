import { useState } from 'react';
import { productionLabel } from './_runtime';
import { Actions, LabFrame, Slider, Stats, Toggle } from './ui';

export default function InfraLab() {
  const [arrival, setArrival] = useState(6);
  const [workers, setWorkers] = useState(3);
  const [service, setService] = useState(2);
  const [outage, setOutage] = useState(false);
  const [tick, setTick] = useState(0);
  const capacity = (outage ? Math.max(0, workers - 1) : workers) / service;
  const backlog = Math.max(0, (arrival - capacity) * tick);
  return (
    <LabFrame
      id="infra"
      title="Queue and worker capacity"
      label={productionLabel}
      intro="Fluid approximation: steady arrivals, deterministic mean service time and one active job per worker. No workload variance."
    >
      <Slider
        label="Arrivals per second"
        min={1}
        max={20}
        value={arrival}
        onChange={(v) => {
          setArrival(v);
          setTick(0);
        }}
      />
      <Slider
        label="Workers"
        min={1}
        max={16}
        value={workers}
        onChange={(v) => {
          setWorkers(v);
          setTick(0);
        }}
      />
      <Slider
        label="Service seconds per job"
        min={1}
        max={8}
        value={service}
        onChange={(v) => {
          setService(v);
          setTick(0);
        }}
      />
      <Toggle
        label="One worker unavailable"
        checked={outage}
        onChange={(on) => {
          setOutage(on);
          setTick(0);
        }}
      />
      <Stats
        items={[
          ['Capacity', capacity.toFixed(2) + ' jobs/s'],
          ['Queue backlog', backlog.toFixed(1) + ' jobs'],
        ]}
      />
      <p className="mono">Simulated elapsed: {tick} s</p>
      <Actions>
        <button className="button primary" onClick={() => setTick((t) => t + 1)}>
          Advance 1 second
        </button>
        <button className="button" onClick={() => setTick(0)}>
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

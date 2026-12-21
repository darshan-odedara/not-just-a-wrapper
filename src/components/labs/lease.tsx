import { useState } from 'react';
import { runtimeLabel } from './_runtime';
import { LabFrame, Status, Toggle } from './ui';

export default function LeaseLab() {
  const [epoch, setEpoch] = useState(1);
  const [stale, setStale] = useState(true);
  return (
    <LabFrame
      id="lease"
      title="Lease ownership and fencing"
      label={runtimeLabel}
      intro="Workers must commit only with the current ownership epoch."
    >
      <div>
        <button className="button primary" onClick={() => setEpoch((n) => n + 1)}>
          Expire lease and reassign
        </button>
      </div>
      <Toggle label="Attempt commit using initial epoch 1" checked={stale} onChange={setStale} />
      <div className="well">
        <p className="mono">
          Stored epoch {epoch}, proposed {stale ? 1 : epoch}
        </p>
        <Status>{stale && epoch !== 1 ? 'Rejected: stale writer' : 'Accepted: matching version'}</Status>
      </div>
    </LabFrame>
  );
}

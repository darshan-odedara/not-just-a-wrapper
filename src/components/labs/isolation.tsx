import { useState } from 'react';
import { CONTEXT_LABEL } from './_context';
import { LabFrame, Status } from './ui';

// A worker scoped to one tenant may only read documents from that tenant.
export default function IsolationLab() {
  const [tenant, setTenant] = useState('A');
  const [requestedTenant, setRequestedTenant] = useState('A');
  return (
    <LabFrame id="isolation" title="Scoped worker" label={CONTEXT_LABEL}>
      <label className="block mt-3">
        Worker tenant
        <select className="field mt-1" value={tenant} onChange={(e) => setTenant(e.target.value)}>
          <option>A</option>
          <option>B</option>
        </select>
      </label>
      <label className="block mt-3">
        Requested document tenant
        <select
          className="field mt-1"
          value={requestedTenant}
          onChange={(e) => setRequestedTenant(e.target.value)}
        >
          <option>A</option>
          <option>B</option>
        </select>
      </label>
      <div className="well mt-3">
        <p className="mono">
          Coordinator → worker (scope {tenant}) → document {requestedTenant}
        </p>
        <Status className="font-bold">
          {tenant === requestedTenant
            ? 'Allowed: scoped document returned'
            : 'Denied: cross-tenant request'}
        </Status>
      </div>
    </LabFrame>
  );
}

import { useState } from 'react';
import { LabFrame, Toggle } from './ui';
import { LABEL } from './_retrieval';

export default function IngestLab() {
  const [version, setVersion] = useState(1);
  const [allowed, setAllowed] = useState(true);
  return (
    <LabFrame id="ingest" title="Document version and visibility" label={LABEL}>
      <label className="block">
        Active document version
        <select
          className="field mt-1"
          value={version}
          onChange={(e) => setVersion(Number(e.target.value))}
        >
          <option value={1}>v1 (30 days)</option>
          <option value={2}>v2 (21 days)</option>
          <option value={0}>Deleted</option>
        </select>
      </label>
      <Toggle label="Caller has access" checked={allowed} onChange={setAllowed} />
      <div className="well mt-3">
        <p className="mono">source: returns-policy / page 4 / span P9</p>
        <p role="status">
          {version && allowed
            ? 'Indexed active v' + version + ': ' + (version === 1 ? '30' : '21') + ' days'
            : 'No eligible record'}
        </p>
      </div>
    </LabFrame>
  );
}

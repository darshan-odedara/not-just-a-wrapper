import { useState } from 'react';
import { LabFrame, Status, Toggle } from './ui';

// A JSON-RPC response resolves the request with the same ID; a notification gets no reply.
export default function RpcLab() {
  const [notify, setNotify] = useState(false);
  const [known, setKnown] = useState(true);
  const [mismatch, setMismatch] = useState(false);
  const request = {
    jsonrpc: '2.0',
    id: notify ? undefined : 7,
    method: known ? 'lookup' : 'missing',
    params: { key: 'A' },
  };
  const response = {
    jsonrpc: '2.0',
    id: mismatch ? 8 : 7,
    ...(known
      ? { result: { value: 'Example' } }
      : { error: { code: -32601, message: 'Method not found' } }),
  };
  return (
    <LabFrame id="rpc" title="Request and response correlation" label="Synthetic JSON-RPC 2.0 exchange">
      <Toggle label="Send a notification without an ID" checked={notify} onChange={setNotify} />
      <Toggle label="Method registered" checked={known} onChange={setKnown} />
      {/* Toggle has no disabled state, so this one keeps its own markup with the same class. */}
      <label className="lab-toggle">
        <input
          type="checkbox"
          disabled={notify}
          checked={!notify && mismatch}
          onChange={(e) => setMismatch(e.target.checked)}
        />
        <span>Inject unrelated response ID</span>
      </label>
      <p className="mt-3">Client to server</p>
      <pre className="mono whitespace-pre-wrap">{JSON.stringify(request, null, 2)}</pre>
      <p className="mt-3">Server to client</p>
      {!notify && (
        <pre className="mono whitespace-pre-wrap">{JSON.stringify(response, null, 2)}</pre>
      )}
      <Status>
        {notify
          ? 'No JSON-RPC reply, even on method failure.'
          : mismatch
            ? 'Unmatched ID. Request 7 remains pending.'
            : known
              ? 'Request 7 resolved with a result.'
              : 'Request 7 failed with method error -32601.'}
      </Status>
    </LabFrame>
  );
}

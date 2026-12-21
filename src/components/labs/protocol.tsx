import { useState } from 'react';
import { Actions, LabFrame, Status, Steps, Toggle } from './ui';

const modernTimeline = [
  'Host prepares scoped request',
  'Client sends per-request metadata',
  'Server validates version and capability',
  'Host invokes approved tool',
  'Server returns typed result',
];
const legacyTimeline = [
  'Client sends initialize',
  'Server returns negotiated capabilities',
  'Client sends initialized notification',
  'Client sends tool call',
  'Server returns result',
];

// Step through an MCP exchange; an unsupported revision stops the sequence at validation.
export default function ProtocolSequenceLab() {
  const [modern, setModern] = useState(true);
  const [supported, setSupported] = useState(true);
  const [step, setStep] = useState(0);
  const [transport, setTransport] = useState('http');
  const timeline = modern ? modernTimeline : legacyTimeline;
  return (
    <LabFrame
      id="protocol"
      title="MCP revision and message sequence"
      label="Interactive lab with a synthetic protocol fixture"
      intro="Compare modern 2026-07-28 per-request metadata with legacy handshake-based revisions."
    >
      <label className="block mt-3">
        Revision
        <select
          className="field mt-1"
          value={modern ? 'modern' : 'legacy'}
          onChange={(e) => {
            setModern(e.target.value === 'modern');
            setStep(0);
          }}
        >
          <option value="modern">2026-07-28 (modern)</option>
          <option value="legacy">2025-11-25 (legacy)</option>
        </select>
      </label>
      <label className="block mt-3">
        Transport
        <select
          className="field mt-1"
          value={transport}
          onChange={(e) => setTransport(e.target.value)}
        >
          <option value="http">Streamable HTTP</option>
          <option value="stdio">stdio</option>
        </select>
      </label>
      <Toggle
        label="Server supports requested revision"
        checked={supported}
        onChange={(on) => {
          setSupported(on);
          setStep(0);
        }}
      />
      <Steps
        current={step}
        items={timeline.map(
          (item, i) => item + (!supported && i === 2 ? ' (unsupported revision)' : ''),
        )}
      />
      <Status className="mono">
        {!supported && step >= 2
          ? 'Incompatible version; invocation blocked'
          : transport === 'http'
            ? 'HTTP message framing'
            : 'Newline-delimited JSON-RPC'}
      </Status>
      <Actions>
        <button
          className="button primary"
          disabled={step >= timeline.length - 1 || (!supported && step >= 2)}
          onClick={() => setStep((s) => s + 1)}
        >
          Next message
        </button>
        <button className="button" onClick={() => setStep(0)}>
          Reset
        </button>
      </Actions>
    </LabFrame>
  );
}

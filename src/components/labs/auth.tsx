import { useState } from 'react';
import { LabFrame, Status, Toggle } from './ui';

// Access is allowed only when issuer, audience and scope all match and the token is not expired.
export default function AuthLab() {
  const [issuer, setIssuer] = useState('trusted-idp');
  const [audience, setAudience] = useState('docs-api');
  const [scope, setScope] = useState('read');
  const [expiry, setExpiry] = useState(false);
  const authorized =
    audience === 'docs-api' && scope === 'read' && !expiry && issuer === 'trusted-idp';
  return (
    <LabFrame
      id="auth"
      title="Authorization claim inspector"
      label="Interactive lab with a synthetic protocol fixture"
      intro="Assume signature verification succeeded. These controls demonstrate additional resource-specific claim checks."
    >
      <label className="block mt-3">
        Issuer
        <select className="field mt-1" value={issuer} onChange={(e) => setIssuer(e.target.value)}>
          <option>trusted-idp</option>
          <option>unknown-idp</option>
        </select>
      </label>
      <label className="block mt-3">
        Audience
        <select
          className="field mt-1"
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
        >
          <option>docs-api</option>
          <option>other-api</option>
        </select>
      </label>
      <label className="block mt-3">
        Scope
        <select className="field mt-1" value={scope} onChange={(e) => setScope(e.target.value)}>
          <option>read</option>
          <option>profile</option>
        </select>
      </label>
      <Toggle label="Token expired" checked={expiry} onChange={setExpiry} />
      <Status className="mono">
        {authorized ? 'ALLOW read docs-api' : 'DENY: claim mismatch or expiry'}
      </Status>
    </LabFrame>
  );
}

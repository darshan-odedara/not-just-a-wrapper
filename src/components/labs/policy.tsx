import { useState } from 'react';
import { approvalDecision, runtimeLabel } from './_runtime';
import { LabFrame, Status, Toggle } from './ui';

// Same host check as the approval lab, framed as the policy decision point.
export default function PolicyLab() {
  const [authorized, setAuthorized] = useState(true);
  const [approved, setApproved] = useState(false);
  const [edited, setEdited] = useState(false);
  return (
    <LabFrame
      id="policy"
      title="Policy decision"
      label={runtimeLabel}
      intro="Proposed action: create synthetic ticket T-7. The host verifies policy and exact action before execution."
    >
      <Toggle label="Caller has resource permission" checked={authorized} onChange={setAuthorized} />
      <Toggle
        label="Approval granted for payload H1"
        checked={approved}
        onChange={(on) => {
          setApproved(on);
          setEdited(false);
        }}
      />
      <Toggle label="Edit payload after approval (H2)" checked={edited} onChange={setEdited} />
      <Status className="mono">{approvalDecision(authorized, approved, edited)}</Status>
    </LabFrame>
  );
}

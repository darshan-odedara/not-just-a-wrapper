import { useState } from 'react';
import { LabFrame, Status } from './ui';
import { LABEL } from './_retrieval';

export default function GroundLab() {
  const [claim, setClaim] = useState('standard');
  return (
    <LabFrame id="ground" title="Evidence-to-claim verification" label={LABEL}>
      <div className="well">
        <p>Source A: Standard products may be returned within 30 days.</p>
        <p>Source B: Final sale products cannot be returned.</p>
      </div>
      <label className="block mt-3">
        Generated claim
        <select className="field mt-1" value={claim} onChange={(e) => setClaim(e.target.value)}>
          <option value="standard">Standard products qualify within 30 days.</option>
          <option value="all">All products qualify within 30 days.</option>
          <option value="unknown">Standard returns include free shipping.</option>
        </select>
      </label>
      <Status className="mt-3 font-bold">
        {claim === 'standard'
          ? 'Supported by source A'
          : claim === 'all'
            ? 'Contradicted by source B'
            : 'Not supported by supplied evidence'}
      </Status>
    </LabFrame>
  );
}

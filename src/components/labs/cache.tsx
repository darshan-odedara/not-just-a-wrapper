import { useState } from 'react';
import { CONTEXT_LABEL } from './_context';
import { LabFrame, Stats, Toggle } from './ui';

// A stable prefix is enough for prefix reuse; a versioned response hit needs all three to match.
export default function CacheLab() {
  const [samePrefix, setSamePrefix] = useState(true);
  const [sameQuestion, setSameQuestion] = useState(false);
  const [samePolicy, setSamePolicy] = useState(true);
  return (
    <LabFrame id="cache" title="Cache key inspector" label={CONTEXT_LABEL}>
      <Toggle label="Stable prompt prefix" checked={samePrefix} onChange={setSamePrefix} />
      <Toggle label="Same request content" checked={sameQuestion} onChange={setSameQuestion} />
      <Toggle label="Same policy version" checked={samePolicy} onChange={setSamePolicy} />
      <Stats
        items={[
          ['Prefix computation', samePrefix ? 'eligible for reuse' : 'miss'],
          ['Versioned response', samePrefix && sameQuestion && samePolicy ? 'hit' : 'miss'],
        ]}
      />
      <p className="muted">
        Provider cache lifetime and tenant partitioning remain separate constraints.
      </p>
    </LabFrame>
  );
}

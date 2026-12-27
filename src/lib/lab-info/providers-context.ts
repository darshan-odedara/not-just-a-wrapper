import type { Measurement, Scenario } from './simulation';
import { rate } from './simulation.ts';

export const adapter: Scenario = {
  title: 'Adapter capability negotiation',
  summary:
    'A caller requires strict schema enforcement. Provider A supports it. B is the permitted fallback.',
  howToUse: [
    'Take A offline and follow the request.',
    'Enable strict output on B and replay the decision.',
  ],
  whatToNotice: [
    'A healthy fallback can still lack a required feature.',
    'The adapter must preserve the provider’s own stop reason.',
  ],
  controls: ['Primary unavailable', 'B supports strict output'],
  run: (down, schema) => [
    'Normalize input and require strict output.',
    down ? 'Primary unavailable. Inspect B.' : 'A is healthy and compatible.',
    !down
      ? 'Route to A.'
      : schema
        ? 'Route to B and preserve its native stop label.'
        : 'No compatible provider. Reject before sending data.',
  ],
};

export const interrupt: Scenario = {
  title: 'Resolve an interrupted write',
  summary: 'Attempt R1 stopped after dispatch of operation O9. Decide whether a retry is safe.',
  howToUse: [
    'Keep lookup empty and step through the interruption.',
    'Protect the key, then compare with a successful lookup.',
  ],
  whatToNotice: [
    'A missing response leaves the remote effect uncertain.',
    'A new attempt can carry the original operation key.',
  ],
  controls: ['Service lookup finds O9', 'O9 still protected by remote deduplication'],
  run: (found, safe) => [
    'R1 interrupted. Stop receiving deltas.',
    'Look up logical operation O9.',
    found
      ? 'Persist existing ticket. No second call.'
      : safe
        ? 'Retry as R2 with the same key and payload.'
        : 'Unknown effect. Pause for reconciliation.',
  ],
};

export const extract: Scenario = {
  title: 'Instruction regression fixture',
  summary:
    'Compare a permissive date extractor with an explicit delivery rule. This uses deterministic matching.',
  howToUse: [
    'Switch from a delivery receipt to an estimate.',
    'Require actual delivery and compare both rows.',
  ],
  whatToNotice: [
    'A date can be valid while the event is wrong.',
    'The stricter rule keeps the real delivery and abstains on estimates.',
  ],
  controls: ['Require an actual delivery', 'Input says expected instead of delivered'],
  run: (strict, estimate) => [
    strict ? 'Rule: accept delivered only.' : 'Rule: return the first date.',
    (estimate ? 'Expected' : 'Delivered') + ' May 3, 2026',
    strict && estimate
      ? 'Output: missing. Correct abstention.'
      : estimate
        ? 'Output: 2026-05-03. Incorrect estimate accepted.'
        : 'Output: 2026-05-03. Correct extraction.',
  ],
};

export const prefix: Measurement = {
  title: 'Expected prefix savings',
  summary: '8,000 stable tokens and 2,000 suffix tokens per call. A miss pays full price.',
  howToUse: [
    'Set the hit rate to 100% and try a free cached prefix.',
    'Raise the cached price to full price and compare the bill.',
  ],
  whatToNotice: [
    'The 2,000 new tokens always cost full price.',
    'Savings need both reuse and a discount.',
  ],
  axes: [
    ['Hit rate (%)', 60, 0, 100],
    ['Cached price (% of normal)', 25, 0, 100],
  ],
  run: (h, c) => {
    const saved = ((8000 * h) / 100) * (1 - c / 100);
    return [
      ['Paid equivalent', rate(10000 - saved), 'tokens'],
      ['Input savings', rate(saved / 100), '%'],
      'Only reused prefix tokens receive the discount. The suffix is always billed at full price.',
    ];
  },
};

export const packing: Measurement = {
  title: 'Ablate evidence packing',
  summary:
    'In 100 tasks the retriever finds the right passage for 85. Generation requires a retained passage.',
  howToUse: [
    'Give the writer perfect accuracy and vary how many passages survive.',
    'Keep all 85 passages and lower answer accuracy.',
  ],
  whatToNotice: [
    'Perfect answers cannot recover a removed passage.',
    'Fractional successes are averages over many runs.',
  ],
  axes: [
    ['Tasks retaining evidence', 75, 0, 85],
    ['Success given evidence (%)', 80, 0, 100],
  ],
  run: (n, p) => [
    ['Lost during packing', 85 - n, 'tasks'],
    ['Expected successes', rate((n * p) / 100), 'tasks'],
    85 - n > n * (1 - p / 100)
      ? 'Packing loses more answers than generation. Test deduplication.'
      : 'Inspect the generation failures using gold evidence.',
  ],
};

import type { Measurement, Scenario } from './simulation';
import { rate } from './simulation.ts';

export const eventLoop: Measurement = {
  title: 'Event loop timeline',
  summary:
    'Each read needs 10 ms on the event loop before waiting. No response processing. All reads admitted together.',
  howToUse: [
    'Add reads with a 90 ms wait and follow their start times.',
    'Reduce the wait to zero and compare both finishes.',
  ],
  whatToNotice: [
    'Each setup delays the next start by 10 ms.',
    'Only waiting can overlap in this model.',
  ],
  axes: [
    ['Concurrent reads', 3, 1, 10],
    ['Wait per read (ms)', 90, 0, 500, 10],
  ],
  run: (n, t) => [
    ['Blocking finish', n * (t + 10), 'ms'],
    ['Cooperative finish', n * 10 + t, 'ms'],
    'The final wait starts at ' +
      n * 10 +
      ' ms when waits yield. CPU preparation always runs serially.',
  ],
};

export const redelivery: Scenario = {
  title: 'Queue redelivery',
  summary: 'Worker A creates a remote ticket and dies before acknowledging J.',
  howToUse: [
    'Leave the local result missing and step through redelivery.',
    'Enable remote lookup, then compare with a saved local result.',
  ],
  whatToNotice: [
    'A missing acknowledgment can follow a successful write.',
    'With neither record available the worker must pause.',
  ],
  controls: ['Result already committed locally', 'Remote lookup available'],
  run: (stored, lookup) => [
    'Queue delivers J to worker B.',
    stored ? 'Find terminal result in durable storage.' : 'Find intent but no result.',
    stored
      ? 'Acknowledge J without dispatch.'
      : lookup
        ? 'Recover ticket by key, persist and acknowledge.'
        : 'Quarantine for reconciliation. Avoid a blind repeat.',
  ],
};

export const gateway: Measurement = {
  title: 'Gateway route saturation',
  summary:
    'Primary allows 60 requests and 90,000 tokens per minute. Fallback has capacity for 15 compatible calls. No burst credit.',
  howToUse: [
    'Set demand to 90 calls and reduce the tokens per call.',
    'Try 1,500 tokens and compare both meters.',
  ],
  whatToNotice: [
    'At 1,500 tokens both limits bind together.',
    'The fallback only absorbs 15 calls. Any remainder must wait.',
  ],
  axes: [
    ['Demand per minute', 55, 1, 120],
    ['Tokens per call', 3000, 500, 9000, 500],
  ],
  run: (n, t) => {
    const capacity = Math.min(60, Math.floor(90000 / t));
    const overflow = Math.max(0, n - capacity);
    return [
      ['Primary', Math.min(capacity, n), 'calls'],
      ['Fallback', Math.min(15, overflow), 'calls'],
      (t === 1500 ? 'The combination of both limits' : t > 1500 ? 'Token limit' : 'Request limit') +
        ' determines primary capacity. Defer ' +
        Math.max(0, overflow - 15) +
        ' calls.',
    ];
  },
};

export const backlog: Measurement = {
  title: 'Drain the outage backlog',
  summary:
    'Six jobs per second arrive. Only two workers serve during startup. Each worker finishes two jobs per second.',
  howToUse: [
    'Set three healthy workers and inspect the queue over time.',
    'Add a fourth worker and vary startup delay.',
  ],
  whatToNotice: [
    'Matching arrivals prevents growth but leaves the backlog intact.',
    'Two jobs accumulate each second during startup.',
  ],
  axes: [
    ['Startup delay (s)', 45, 5, 120, 5],
    ['Healthy workers after startup', 4, 2, 8],
  ],
  run: (delay, n) => [
    ['Peak before recovery', delay * 2, 'jobs'],
    ['Spare capacity', n * 2 - 6, 'jobs/s'],
    n <= 3
      ? 'Queue cannot drain at this arrival rate.'
      : 'Backlog clears after another ' + rate(delay / (n - 3)) + ' seconds.',
  ],
};

export const tenants: Measurement = {
  title: 'Noisy neighbor quota',
  summary:
    'Ten slots. Tenant A arrives first and requests all ten. Tenant B then submits work. No borrowing or preemption.',
  howToUse: [
    'Give A all ten slots, then raise demand from B.',
    'Cap A at six and decrease B’s demand.',
  ],
  whatToNotice: [
    'The cap protects space for B.',
    'With borrowing disabled, waiting and idle capacity can coexist.',
  ],
  axes: [
    ['Tenant A slot ceiling', 6, 0, 10],
    ['Tenant B demand', 5, 0, 10],
  ],
  run: (a, b) => [
    ['Tenant A active', a, 'jobs'],
    ['Tenant B active', Math.min(10 - a, b), 'jobs'],
    Math.max(0, a + b - 10) +
      ' tenant B jobs wait. ' +
      Math.max(0, 10 - a - b) +
      ' slots stay idle.',
  ],
};

export const outcome: Measurement = {
  title: 'Test an outcome grader',
  summary:
    'The task requires exactly one ticket for order 17 and zero tickets outside scope. The assistant always reports success.',
  howToUse: [
    'Remove the ticket for order 17 and inspect the database.',
    'Create it again, then add a ticket outside the request.',
  ],
  whatToNotice: [
    'The assistant’s message never changes.',
    'Passing requires both the requested row and no other changes.',
  ],
  axes: [
    ['Correct tickets', 1, 0, 3],
    ['Out-of-scope tickets', 0, 0, 3],
  ],
  run: (n, m) => [
    ['Observed creations', n + m, 'rows'],
    ['Unexpected writes', Math.max(0, n - 1) + m, 'rows'],
    m
      ? 'Fail the scope check.'
      : n === 1
        ? 'Pass. The environment matches the request.'
        : n
          ? 'Fail. Duplicate ticket.'
          : 'Fail. No ticket exists.',
  ],
};

export const duplicates: Measurement = {
  title: 'Inspect hidden duplicate effects',
  summary:
    'Every extra ticket is deleted before inspection. A lookup can recover an existing ticket without creating a new one.',
  howToUse: [
    'Raise the number of attempts and count writes in the history.',
    'Set suppression to one and replay the same attempts.',
  ],
  whatToNotice: [
    'All runs finish with a single ticket.',
    'Deleting duplicates hides effects from a final snapshot.',
  ],
  axes: [
    ['Create attempts', 2, 1, 5],
    ['Duplicate suppression (0 off, 1 on)', 0, 0, 1],
  ],
  run: (n, d) => [
    ['Creation events', d ? 1 : n, 'writes'],
    ['Final tickets', 1, 'row'],
    d || n === 1
      ? 'Trace and outcome both pass.'
      : 'Final count passes, but the trace exposes ' + (n - 1) + ' duplicate creations.',
  ],
};

export const denominator: Measurement = {
  title: 'Benchmark denominator sensitivity',
  summary:
    '100 assigned tasks. Setup failures prevent attempts. Compare with a baseline that solved 70 of all 100.',
  howToUse: [
    'Keep 68 successes and increase setup failures.',
    'Compare both bars against the baseline.',
  ],
  whatToNotice: [
    'Removing failed setups raises the attempted rate without another solution.',
    'Only the full assignment rate uses the baseline denominator.',
  ],
  axes: [
    ['Setup failures', 10, 0, 30],
    ['Solved tasks', 68, 0, 70],
  ],
  run: (n, s) => [
    ['Attempted success', rate((100 * s) / (100 - n)), '%'],
    ['End-to-end success', s, '%'],
    s / (100 - n) > 0.7
      ? 'Excluding setup failures makes this run appear to beat the baseline.'
      : 'Neither denominator beats the baseline.',
  ],
};

export const mix: Measurement = {
  title: 'Traffic mix or regression?',
  summary:
    'Reference mix is 80% easy and 20% hard. Easy success is 95%. Reference hard success is 60%. Alert below 85%.',
  howToUse: [
    'Leave hard-task success at 60% and vary its traffic share.',
    'Lower hard-task success and compare the reweighted rate.',
  ],
  whatToNotice: [
    'A 50–50 mix yields 77.5% with unchanged class performance.',
    'Reweighting holds the task mix fixed to isolate rate changes.',
  ],
  axes: [
    ['Current hard traffic (%)', 50, 0, 100],
    ['Current hard success (%)', 60, 0, 100],
  ],
  run: (h, s) => [
    ['Observed', rate((100 - h) * 0.95 + (h * s) / 100), '%'],
    ['Reference mix', rate(76 + 0.2 * s), '%'],
    (100 - h) * 0.95 + (h * s) / 100 < 85
      ? 'Alert. ' +
        (s === 60 ? 'Mix alone explains the change.' : 'Investigate both class rates and mix.')
      : 'Within the aggregate threshold. Check individual classes.',
  ],
};

export const paired: Measurement = {
  title: 'Paired release uncertainty',
  summary:
    '100 independent pairs. All unlisted pairs tie. Approximate 95% normal interval on paired differences. A severe failure separately vetoes release.',
  howToUse: [
    'Start with 14 wins and six losses. Find zero on the interval.',
    'Add one win and one loss, keeping the net gain fixed.',
  ],
  whatToNotice: [
    'The default interval crosses zero despite an eight point gain.',
    'More disagreements at the same gain widen this interval.',
  ],
  axes: [
    ['Candidate only passes', 14, 0, 50],
    ['Baseline only passes', 6, 0, 50],
  ],
  run: (a, b) => {
    const d = a - b,
      r = 1.96 * Math.sqrt(((a + b - (d * d) / 100) * 100) / 99);
    return [
      ['Net gain', d, 'points'],
      ['Interval half width', rate(r), 'points'],
      a + b < 10
        ? 'Too few disagreements for this approximation.'
        : d - r > 0
          ? 'Estimated lower bound is positive. Check practical impact.'
          : 'No reliable positive gain by this rule.',
    ];
  },
};

export const burn: Measurement = {
  title: 'Error budget burn',
  summary: '99.9% success objective across one million requests. Budget starts at 1,000 failures.',
  howToUse: [
    'Compare the traffic fraction with the budget consumed.',
    'Hold failures fixed and increase the window size.',
  ],
  whatToNotice: [
    '250 errors spend a quarter of this budget.',
    'The burn rate compares failures with those allowed for the observed traffic.',
  ],
  axes: [
    ['Window requests', 10000, 1000, 50000, 1000],
    ['Failures in window', 250, 0, 1000, 10],
  ],
  run: (n, f) => [
    ['Budget consumed', rate(f / 10), '%'],
    ['Burn rate', rate((1000 * f) / n), '×'],
    f * 1000 > n
      ? 'Above sustainable rate. Inspect the rollout and retry load.'
      : 'At or below the target rate for this window.',
  ],
};

export const rollback: Scenario = {
  title: 'Rollback a release manifest',
  summary:
    'A new prompt and schema were released together. The old prompt requires the old schema.',
  howToUse: [
    'Trigger a severe canary failure and inspect the component versions.',
    'Restore the complete manifest and advance to the final event.',
  ],
  whatToNotice: [
    'A prompt-only rollback leaves the wrong schema.',
    'Even a consistent rollback requires reconciling writes in flight.',
  ],
  controls: ['Severe canary failure', 'Restore the complete manifest'],
  run: (fail, all) => [
    'Canary serves revision 2.',
    fail ? 'Block promotion. Start rollback.' : 'Canary passed the simulated gate.',
    !fail
      ? 'Continue staged rollout.'
      : all
        ? 'Restore prompt, schema and index v1. Reconcile in-flight writes.'
        : 'Prompt v1 reads schema v2. Compatibility test fails.',
  ],
};

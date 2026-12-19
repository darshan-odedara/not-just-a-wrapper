type Axis = [label: string, initial: number, min: number, max: number, step?: number];
type Reading = [label: string, value: number, unit: string];
type Experiment = {
  title: string;
  assumptions: string;
  axes: [Axis, Axis];
  run: (x: number, y: number) => [Reading, Reading, string];
};
const rate = (v: number) => Number(v.toFixed(2));
export const experiments: Record<string, Experiment> = {
  'D2.09': {
    title: 'Expected prefix savings',
    assumptions: '8,000 stable tokens and 2,000 suffix tokens per call. A miss pays full price.',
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
  },
  'D2.10': {
    title: 'Ablate evidence packing',
    assumptions:
      'In 100 tasks the retriever finds the right passage for 85. Generation requires a retained passage.',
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
  },
  'D5.03': {
    title: 'Tool admission deadline',
    assumptions: 'Two independent reads need 450 ms each. Reserve 200 ms for serialization.',
    axes: [
      ['Remaining deadline (ms)', 900, 200, 1500, 50],
      ['Available slots', 1, 1, 2],
    ],
    run: (t, n) => {
      const need = 900 / n + 200;
      return [
        ['Time required', need, 'ms'],
        ['Slack', t - need, 'ms'],
        need > t
          ? 'Decline the plan before dispatch.'
          : 'Both reads fit under deterministic service times.',
      ];
    },
  },
  'D4.01': {
    title: 'Route only unresolved tickets',
    assumptions: 'A rules engine solves 84 of 100 tasks. Each remaining agent call costs USD 0.20.',
    axes: [
      ['Escalated to agent', 16, 0, 16],
      ['Success on escalations (%)', 50, 0, 100],
    ],
    run: (n, p) => [
      ['Expected resolutions', rate(84 + (n * p) / 100), 'of 100'],
      ['Extra spend', rate(n * 0.2), 'USD'],
      n * p
        ? 'Incremental cost per extra resolution is USD ' + rate(20 / p) + '.'
        : 'No additional resolutions. Cost per extra resolution is undefined.',
    ],
  },
  'D4.03': {
    title: 'Parallel join deadline',
    assumptions:
      'A 100 ms router precedes inventory (400 ms) and price. A complete quote needs both plus 150 ms formatting.',
    axes: [
      ['Price latency (ms)', 700, 100, 1500, 50],
      ['Quote deadline (ms)', 1000, 500, 2200, 50],
    ],
    run: (t, d) => {
      const parallel = 250 + Math.max(t, 400),
        serial = 650 + t;
      return [
        ['Serial', serial, 'ms'],
        ['Parallel', parallel, 'ms'],
        parallel > d
          ? 'Even the parallel join misses. Withhold the quote.'
          : serial > d
            ? 'Only the parallel join meets the deadline.'
            : 'Either schedule can return a complete quote.',
      ];
    },
  },
  'D4.04': {
    title: 'Prune a two-level plan tree',
    assumptions:
      'Three root options cost one evaluation each. Each retained option has three children.',
    axes: [
      ['Retained parents', 2, 1, 3],
      ['Evaluation budget', 9, 3, 12],
    ],
    run: (n, b) => [
      ['Required evaluations', 3 + 3 * n, 'nodes'],
      ['Children scored', Math.min(b - 3, n * 3), 'nodes'],
      b >= 3 + n * 3
        ? 'All retained branches explored.'
        : 'Budget reached before all children were scored. A better unseen option may exist.',
    ],
  },
  'D4.06': {
    title: 'Measure coordination overhead',
    assumptions:
      'Every worker gets either the same 4,000-token transcript or a scoped brief. Each returns 250 tokens to the coordinator.',
    axes: [
      ['Workers', 3, 1, 10],
      ['Brief length (tokens)', 500, 100, 4000, 100],
    ],
    run: (n, t) => [
      ['Broadcast plus returns', n * 4250, 'tokens'],
      ['Scoped plus returns', n * (250 + t), 'tokens'],
      'Savings of ' +
        n * (4000 - t) +
        ' tokens matter only if workers can still resolve their assigned dependencies.',
    ],
  },
  'D5.09': {
    title: 'Lease and stale writer race',
    assumptions:
      'Last renewal at 10 s. A worker pauses at 12 s. A replacement claims the job one second after expiry.',
    axes: [
      ['Lease duration (s)', 30, 5, 60],
      ['Pause duration (s)', 35, 1, 80],
    ],
    run: (lease, pause) => [
      ['Lease expires', 10 + lease, 's'],
      ['Original worker resumes', 12 + pause, 's'],
      pause + 12 >= 11 + lease
        ? 'Reject epoch 7. Epoch 8 owns the job.'
        : pause + 12 >= 10 + lease
          ? 'Expired. Do not commit even before replacement.'
          : 'Epoch 7 remains valid at resume.',
    ],
  },
  'M10.X01': {
    title: 'Targeted versus full-file reads',
    assumptions:
      'Four edits, 60,000 bytes per file. A narrow read that misses context requires a full reread.',
    axes: [
      ['Targeted read (bytes)', 1500, 500, 20000, 500],
      ['Misses requiring reread', 1, 0, 4],
    ],
    run: (n, m) => [
      ['Full reads', 240000, 'bytes'],
      ['Targeted with recovery', 4 * n + m * 60000, 'bytes'],
      4 * n + m * 60000 >= 240000
        ? 'No transfer advantage. Inspect missed dependencies.'
        : 'Fewer bytes transferred. Check patch success independently.',
    ],
  },
  'D7.01': {
    title: 'Event loop timeline',
    assumptions:
      'Each read needs 10 ms on the event loop before waiting. No response processing. All reads admitted together.',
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
  },
  'D7.04': {
    title: 'Gateway route saturation',
    assumptions:
      'Primary allows 60 requests and 90,000 tokens per minute. Fallback has capacity for 15 compatible calls. No burst credit.',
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
        (t > 1500 ? 'Token limit' : 'Request limit') +
          ' determines primary capacity. Defer ' +
          Math.max(0, overflow - 15) +
          ' calls.',
      ];
    },
  },
  'D7.06': {
    title: 'Drain the outage backlog',
    assumptions:
      'Six jobs per second arrive. Only two workers serve during startup. Each worker finishes two jobs per second.',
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
  },
  'D7.07': {
    title: 'Noisy neighbor quota',
    assumptions:
      'Ten slots. Tenant A arrives first and requests all ten. Tenant B then submits work. No borrowing or preemption.',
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
  },
  'D8.01': {
    title: 'Test an outcome grader',
    assumptions:
      'The task requires exactly one ticket for order 17 and zero tickets outside scope. The assistant always reports success.',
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
  },
  'D8.04': {
    title: 'Inspect hidden duplicate effects',
    assumptions:
      'Every extra ticket is deleted before inspection. A lookup can recover an existing ticket without creating a new one.',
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
  },
  'D8.05': {
    title: 'Benchmark denominator sensitivity',
    assumptions:
      '100 assigned tasks. Setup failures prevent attempts. Compare with a baseline that solved 70 of all 100.',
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
  },
  'D8.10': {
    title: 'Traffic mix or regression?',
    assumptions:
      'Reference mix is 80% easy and 20% hard. Easy success is 95%. Reference hard success is 60%. Alert below 85%.',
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
  },
  'M12.X01': {
    title: 'Paired release uncertainty',
    assumptions:
      '100 independent pairs. All unlisted pairs tie. Approximate 95% normal interval on paired differences. A severe failure separately vetoes release.',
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
  },
  'D7.09': {
    title: 'Error budget burn',
    assumptions:
      '99.9% success objective across one million requests. Budget starts at 1,000 failures.',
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
  },
  'D8.09': {
    title: 'Can reviewers keep up?',
    assumptions:
      '120 actions arrive per hour. Each needs one review. Ignore breaks and variation. Pending actions never auto-approve.',
    axes: [
      ['Reviewers', 6, 1, 12],
      ['Minutes per review', 3, 1, 10],
    ],
    run: (n, m) => [
      ['Review capacity', rate((n * 60) / m), 'per hour'],
      ['Queue growth', rate(Math.max(0, 120 - (n * 60) / m)), 'per hour'],
      (n * 60) / m <= 120
        ? 'No spare capacity. Limit admissions or add reviewers.'
        : 'Capacity exceeds mean demand. Test bursts before rollout.',
    ],
  },
  'D4.10': {
    title: 'Cost of selective autonomy',
    assumptions:
      'Rules resolve 760 of 1,000 for USD 10 total. All 240 misses go to the agent. Agent-only resolves 850.',
    axes: [
      ['Additional hybrid resolutions', 90, 0, 240],
      ['Agent cost (cents)', 4, 1, 20],
    ],
    run: (n, c) => [
      ['Agent-only spend', 10 * c, 'USD'],
      ['Hybrid spend', rate(10 + 2.4 * c), 'USD'],
      'Hybrid resolves ' +
        (760 + n) +
        ' cases. ' +
        (n < 90
          ? 'Lower quality than agent-only.'
          : 'At least as many resolutions. Compare risk and cost.'),
    ],
  },
  'M15.X01': {
    title: 'Resident versus active jobs',
    assumptions:
      'Stable throughput of two jobs per second. Each job waits for approval without holding a worker.',
    axes: [
      ['Mean active time (s)', 20, 1, 60],
      ['Mean approval wait (s)', 100, 0, 300, 5],
    ],
    run: (s, w) => [
      ['Jobs in system', 2 * (s + w), 'mean'],
      ['Busy workers', 2 * s, 'mean'],
      'Persist ' + 2 * w + ' waiting jobs on average. Provision extra compute for variability.',
    ],
  },
};

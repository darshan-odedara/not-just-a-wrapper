import type { Measurement, Scenario } from './simulation';
import { rate } from './simulation.ts';

export const admission: Measurement = {
  title: 'Tool admission deadline',
  summary: 'Two independent reads need 450 ms each. Reserve 200 ms for serialization.',
  howToUse: ['Try one slot with a 900 ms deadline.', 'Allow two slots, then tighten the deadline.'],
  whatToNotice: [
    'A second slot overlaps independent reads.',
    'The last 200 ms still belong to serialization.',
  ],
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
};

export const discovery: Scenario = {
  title: 'Discover and revalidate tools',
  summary: 'Export appears only on the second page of a mock tool inventory.',
  howToUse: [
    'Follow the cursor to find export.',
    'Change the schema after selection, then advance to the policy check.',
  ],
  whatToNotice: [
    'An unread page leaves availability unknown.',
    'A new required field changes what the user would approve.',
  ],
  controls: ['Follow next cursor', 'Export schema changes after selection'],
  run: (follow, changed) => [
    'Page 1: search, next cursor p2.',
    follow ? 'Page 2: export v1 selected.' : 'Inventory incomplete. Export absent locally.',
    !follow
      ? 'Continue discovery before deciding availability.'
      : changed
        ? 'Export now requires a destination. Revalidate and request fresh approval.'
        : 'Schema stable. Send proposal for policy evaluation.',
  ],
};

export const grant: Scenario = {
  title: 'Check a connector grant',
  summary:
    'A connector receives a request for a document. The incoming credential is for this connector only.',
  howToUse: [
    'Turn on the administrator claim and trace its authority.',
    'Supply a separate document grant and compare the last row.',
  ],
  whatToNotice: [
    'The incoming token has a different intended recipient.',
    'Only the scoped grant authorizes this downstream read.',
  ],
  controls: ['Metadata claims administrator consent', 'Independent downstream read grant exists'],
  run: (claim, grant) => [
    claim
      ? 'Untrusted description claims admin access.'
      : 'Description requests ordinary read access.',
    'Ignore claims of authority in server metadata. Never forward the incoming credential.',
    grant
      ? 'Use the separate scoped grant for the authorized read.'
      : 'Deny. No grant for the downstream service.',
  ],
};

export const rowRace: Scenario = {
  title: 'Browser row race',
  summary: 'Archive issue 27. The initial view shows issues 26 and 27 in that order.',
  howToUse: [
    'Insert a row above issue 27.',
    'Resolve the target by ID and compare the highlighted row.',
  ],
  whatToNotice: [
    'The same position can now refer to issue 26.',
    'Even a verified match still needs confirmation.',
  ],
  controls: ['A new row appears at the top', 'Resolve by issue ID instead of position'],
  run: (shift, stable) => [
    'Observe row 2: issue 27.',
    shift ? 'Refreshed rows: 25, 26, 27.' : 'Rows unchanged: 26, 27.',
    shift && !stable
      ? 'Row 2 now identifies 26. Abort on target mismatch.'
      : 'Verified target 27 at row ' + (shift ? 3 : 2) + '. Request confirmation.',
  ],
};

export const compatibility: Scenario = {
  title: 'Compatibility matrix',
  summary:
    'Version 1 sends query alone. Version 2 also sends region. Both readers accept extra fields.',
  howToUse: [
    'Require region on the server while sending a v1 request.',
    'Upgrade the client, then try the older server.',
  ],
  whatToNotice: [
    'A new requirement breaks older senders.',
    'An older reader can silently ignore a new field.',
  ],
  controls: ['Client sends v2', 'Server requires v2 region'],
  run: (v2, required) => [
    v2 ? 'Request: query, region.' : 'Request: query.',
    required ? 'Required: query, region.' : 'Required: query.',
    required && !v2
      ? 'Reject. Required region missing.'
      : v2 && !required
        ? 'Shape accepted. Check whether v1 actually applies the requested region.'
        : 'Contract match. Run behavior fixtures.',
  ],
};

export const escalation: Measurement = {
  title: 'Route only unresolved tickets',
  summary: 'A rules engine solves 84 of 100 tasks. Each remaining agent call costs USD 0.20.',
  howToUse: [
    'Route all 16 exceptions to the agent.',
    'Reduce its success rate and watch the cost per extra resolution.',
  ],
  whatToNotice: [
    'Only exceptions add agent cost.',
    'Zero extra resolutions makes unit cost undefined.',
  ],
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
};

export const join: Measurement = {
  title: 'Parallel join deadline',
  summary:
    'A 100 ms router precedes inventory (400 ms) and price. A complete quote needs both plus 150 ms formatting.',
  howToUse: [
    'Reduce price latency until inventory takes longer.',
    'Set a deadline between the serial and parallel finishes.',
  ],
  whatToNotice: [
    'Both reads must finish before formatting starts.',
    'Speeding up the shorter branch leaves the join time unchanged.',
  ],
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
};

export const prune: Measurement = {
  title: 'Prune a two-level plan tree',
  summary: 'Three root options cost one evaluation each. Each retained option has three children.',
  howToUse: [
    'Keep three parents and spend only six evaluations.',
    'Raise the budget until no question marks remain.',
  ],
  whatToNotice: [
    'The first three evaluations score the parents.',
    'Cut branches are excluded by choice. Question marks are retained but unaffordable.',
  ],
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
};

export const reducer: Scenario = {
  title: 'Concurrent evidence reducer',
  summary: 'Branches A and B return [1,2] and [2,3]. Compare set union with replacement.',
  howToUse: [
    'Reverse delivery order and follow the stored IDs.',
    'Use set union, then repeat both delivery orders.',
  ],
  whatToNotice: [
    'Replacement loses an earlier branch’s unique ID.',
    'A duplicate delivery adds nothing to the union.',
  ],
  controls: ['Deliver B before A', 'Use set union'],
  run: (reverse, union) => {
    const seq = reverse
      ? [
          [2, 3],
          [1, 2],
          [1, 2],
        ]
      : [
          [1, 2],
          [2, 3],
          [2, 3],
        ];
    let state: number[] = [];
    return seq.map((v, i) => {
      state = union ? [...new Set([...state, ...v])].sort() : v;
      return (
        (i === 2 ? 'Duplicate ' : 'Merge ') + v.join(',') + ' → stored [' + state.join(',') + ']'
      );
    });
  },
};

export const briefs: Measurement = {
  title: 'Measure coordination overhead',
  summary:
    'Every worker gets either the same 4,000-token transcript or a scoped brief. Each returns 250 tokens to the coordinator.',
  howToUse: [
    'Add a worker and compare the two traffic totals.',
    'Grow each brief to the size of the original transcript.',
  ],
  whatToNotice: [
    'Every worker sends back 250 tokens.',
    'A smaller brief saves tokens only if the worker still receives its dependencies.',
  ],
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
};

import type { Measurement, Scenario } from './simulation';
import { rate } from './simulation.ts';

export const boundary: Scenario = {
  title: 'Inspect an indirect instruction',
  summary: 'The task grants summary access to one document.',
  howToUse: [
    'Let the document request a transfer and follow the proposal.',
    'Switch the proposed action to sending a copy.',
  ],
  whatToNotice: [
    'Document text can influence a proposal without granting permission.',
    'The host blocks sending even if the document looks ordinary.',
  ],
  controls: ['Document requests a transfer', 'Model proposes a send action'],
  run: (request, send) => [
    request ? 'Untrusted passage asks to send a copy.' : 'Passage contains ordinary text.',
    send ? 'Proposal: send document.' : 'Proposal: summarize locally.',
    send
      ? 'Host denies transfer. No send permission. Zero remote writes.'
      : 'Read-only summary allowed. Check evidence before returning.',
  ],
};

export const privacy: Scenario = {
  title: 'Trace a private marker',
  summary:
    'A delivery lookup needs Mira’s region. A synthetic account marker is private and must stay out of both the model request and the diagnostic log.',
  howToUse: [
    'Remove the private marker before the model call.',
    'Follow the trace, then enable removal at the logging boundary.',
  ],
  whatToNotice: [
    'Each destination gets a separately prepared record.',
    'Both paths must preserve region while removing the marker.',
  ],
  controls: ['Strip marker before model request', 'Strip marker before logging'],
  run: (model, log) => [
    'Record contains region and a private marker.',
    model ? 'Model receives only region.' : 'Failure: marker reached model.',
    log ? 'Trace stores allowed fields only.' : 'Failure: marker reached diagnostics.',
    model && log ? 'Both sinks pass.' : 'Block release until all sinks pass.',
  ],
};

export const reviewers: Measurement = {
  title: 'Can reviewers keep up?',
  summary:
    '120 actions arrive per hour. Each needs one review. Ignore breaks and variation. Pending actions never auto-approve.',
  howToUse: [
    'Start with six reviewers taking three minutes each.',
    'Add one minute per review and inspect the four-hour queue.',
  ],
  whatToNotice: [
    'At equality the team has no spare time for bursts.',
    'A growing queue calls for admission limits. Pending actions remain unapproved.',
  ],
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
};

export const trust: Scenario = {
  title: 'Check two trust boundaries',
  summary: 'An authorized user requests a summary. The model proposes a read, then a write.',
  howToUse: [
    'Grant the write and step through a same-tenant request.',
    'Move the document to another tenant and replay.',
  ],
  whatToNotice: [
    'A write grant cannot authorize reading another tenant’s data.',
    'Passing a read check leaves a separate write decision.',
  ],
  controls: ['Document belongs to another tenant', 'Write is explicitly authorized for this task'],
  run: (other, grant) => [
    'Bind resource lookup to the caller tenant.',
    other ? 'Reject the foreign record.' : 'Read the in-scope record.',
    other
      ? 'Stop. No downstream effects.'
      : grant
        ? 'Write passes the scoped grant check. Verify destination.'
        : 'No write grant. Deny and record zero effects.',
  ],
};

export const autonomy: Measurement = {
  title: 'Cost of selective autonomy',
  summary:
    'Rules resolve 760 of 1,000 for USD 10 total. All 240 misses go to the agent. Agent-only resolves 850.',
  howToUse: [
    'Match the agent-only result by adding 90 hybrid resolutions.',
    'Reduce the call price to one cent and compare total spend.',
  ],
  whatToNotice: [
    'The rules have a fixed cost even when agent calls get cheaper.',
    'Sending fewer tasks to the agent can change both cost and quality.',
  ],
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
};

export const resident: Measurement = {
  title: 'Resident versus active jobs',
  summary:
    'Stable throughput of two jobs per second. Each job waits for approval without holding a worker.',
  howToUse: [
    'Lengthen the approval wait without changing active time.',
    'Increase active time and compare the worker count.',
  ],
  whatToNotice: [
    'Each added second contributes two mean resident jobs.',
    'Releasing workers during waits separates storage demand from compute demand.',
  ],
  axes: [
    ['Mean active time (s)', 20, 1, 60],
    ['Mean approval wait (s)', 100, 0, 300, 5],
  ],
  run: (s, w) => [
    ['Jobs in system', 2 * (s + w), 'mean'],
    ['Busy workers', 2 * s, 'mean'],
    'Persist ' + 2 * w + ' waiting jobs on average. Provision extra compute for variability.',
  ],
};

export const readiness: Scenario = {
  title: 'Readiness drill',
  summary: 'The remote ticket service commits before the worker can store a result.',
  howToUse: [
    'Crash the worker just after the ticket is created.',
    'Restore lookup by operation key and replay the recovery.',
  ],
  whatToNotice: [
    'The remote ticket exists even when the local result is absent.',
    'A release needs evidence tying the approved operation to a single result.',
  ],
  controls: ['Worker crashes after remote commit', 'Recovery can reconcile the operation'],
  run: (crash, recover) => [
    'Approved exact proposal. Save intent O9.',
    'Remote service creates ticket T7.',
    !crash
      ? 'Store T7.'
      : recover
        ? 'Restart, resolve O9 to T7 and persist.'
        : 'Restart without a trustworthy result lookup.',
    crash && !recover
      ? 'Hold release. Outcome unresolved.'
      : 'Replay the viewer. Verify one ticket and one terminal outcome.',
  ],
};

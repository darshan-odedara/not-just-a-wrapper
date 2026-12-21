import type { LabInfo } from '../lab-types';

export const info: Record<string, LabInfo> = {
  workflow: {
    title: 'Bounded execution state machine',
    summary:
      'An agent run modelled as a fixed sequence of states with a transition budget, a policy check and a tool step. Some lessons swap in their own stages and title; the guards are the same.',
    howToUse: [
      'Press Next state to move one transition at a time.',
      'Lower the Transition budget slider, or untick Tool proposal authorized, then step again.',
      'Tick Inject tool error, or press Cancel mid-run, to see the other stop conditions.',
      'Press Reset to start from the first state.',
    ],
    whatToNotice: [
      'The first state is free, so a budget equal to the number of transitions finishes exactly on the last state.',
      'Without authorization the run stops with Denied by policy at the third state, before any tool runs.',
      'Every stop is explicit: Cancelled, Denied by policy, Tool error or Budget exhausted, and Next state is then disabled.',
    ],
  },
  durable: {
    title: 'Crash recovery and remote effects',
    summary:
      'A worker creates a ticket in a remote service and crashes at a boundary you choose. A replacement worker recovers, and the lab counts how many remote tickets exist at the end.',
    howToUse: [
      'Pick a boundary in Crash after.',
      'Tick or untick Remote service supports idempotency key and Recover by operation-key lookup.',
      'Press Next event until the run completes, then read the ticket count.',
      'Press Reset to replay with the same settings.',
    ],
    whatToNotice: [
      'Only a crash right after Remote ticket created can duplicate the ticket, and only when both protections are off.',
      'Either protection alone is enough: the operation key resolves the existing ticket instead of creating a second one.',
      'A crash before the ticket exists is harmless; the replacement simply creates the one ticket.',
    ],
  },
  approval: {
    title: 'Action-bound approval',
    summary:
      'Approval is tied to the exact payload of the proposed action, here creating synthetic ticket T-7. The host allows execution only if the caller has permission and the approved payload is unchanged.',
    howToUse: [
      'Tick Approval granted for payload H1 and read the decision.',
      'Tick Edit payload after approval (H2) to change the action after it was approved.',
      'Untick Caller has resource permission to remove the caller\'s authority.',
    ],
    whatToNotice: [
      'Editing the payload after approval turns ALLOW into DENY: stale approval hash.',
      'Approval cannot replace permission: without it the decision is DENY whatever the approval says.',
      'Granting approval again clears the edit, because the new approval covers the current payload.',
    ],
  },
  policy: {
    title: 'Policy decision',
    summary:
      'The host checks caller permission and a payload-bound approval before it runs the proposed action, creating synthetic ticket T-7. The decision is ALLOW, DENY or WAITING.',
    howToUse: [
      'Start with the defaults and read the decision.',
      'Tick Approval granted for payload H1, then tick Edit payload after approval (H2).',
      'Untick Caller has resource permission and compare.',
    ],
    whatToNotice: [
      'With permission but no approval the action waits rather than failing.',
      'Missing permission is checked before approval, so it always gives DENY: missing resource authority.',
      'Changing the payload after approval invalidates it with a stale hash.',
    ],
  },
  lease: {
    title: 'Lease ownership and fencing',
    summary:
      'A worker holds a lease identified by an epoch number. When the lease expires and is reassigned the epoch goes up, and the store accepts a commit only with the current epoch.',
    howToUse: [
      'Press Expire lease and reassign to bump the stored epoch.',
      'Keep Attempt commit using initial epoch 1 ticked to act as the old worker.',
      'Untick it to commit as the current owner.',
    ],
    whatToNotice: [
      'Before any reassignment, epoch 1 is current and the commit is accepted.',
      'After one reassignment the old worker with epoch 1 is rejected as a stale writer.',
      'The current owner, proposing the stored epoch, is always accepted.',
    ],
  },
  replay: {
    title: 'Restore a snapshot and replay events',
    summary:
      'A local view is rebuilt from a snapshot plus a stream of numbered events. Each event applies only if it is the next sequence number, so replays and duplicates are skipped.',
    howToUse: [
      'Choose a starting point in Snapshot version.',
      'Leave Deliver event 3 twice ticked to include a duplicate delivery.',
      'Press Next delivery repeatedly and read the status line; press Reset to start over.',
    ],
    whatToNotice: [
      'Events at or below the snapshot version are skipped, so a later snapshot means fewer events to apply.',
      'The second delivery of event 3 is skipped and the version stays at v3.',
      'Remote calls stay at 0 throughout: replay updates only the local view, never the ticket service.',
    ],
  },
  infra: {
    title: 'Queue and worker capacity',
    summary:
      'Capacity is workers divided by service time. When arrivals exceed capacity, the backlog grows by the difference every second.',
    howToUse: [
      'Set Arrivals per second, Workers and Service seconds per job.',
      'Press Advance 1 second a few times and watch Queue backlog.',
      'Tick One worker unavailable to remove a worker; press Reset to clear the clock.',
    ],
    whatToNotice: [
      'At the defaults, 3 workers at 2 seconds per job give 1.5 jobs/s against 6 arrivals, so the backlog grows by 4.5 jobs a second.',
      'The backlog stays at 0 only when capacity is at least the arrival rate, for example 12 workers at 2 seconds per job.',
      'With capacity exactly matched, losing one worker is enough to start a backlog.',
    ],
  },
  stats: {
    title: 'Trial probability and uncertainty',
    summary:
      'For independent attempts with the same success probability, compares succeeding at least once (Pass@k) with succeeding every time (Pass^k). It also shows how sample size sets the uncertainty of a measured rate.',
    howToUse: [
      'Move Per-trial success probability and Independent attempts (k).',
      'Compare the Pass@k and Pass^k figures.',
      'Move Sample size and watch the Wilson interval.',
    ],
    whatToNotice: [
      'At 0.8 and k of 3, Pass@k is 99.2% while Pass^k is only 51.2%.',
      'Raising k pushes the two figures apart: one rises toward 100%, the other falls toward 0%.',
      'A larger sample narrows the interval; at 20 samples it is wide even for the same rate.',
    ],
  },
  judge: {
    title: 'Blind pairwise grade',
    summary:
      'Two answers to the same task shown side by side without labels, as a grader would see them. Only one is supported by the source.',
    howToUse: [
      'Read the task and source, then pick Prefer this answer under one position.',
      'Read the feedback in the status line.',
      'Press Swap order to flip the positions and grade again.',
    ],
    whatToNotice: [
      'The correct choice depends on the source, not on which position the answer sits in.',
      'Swap order clears the grade, so each ordering is judged fresh, which is how position bias is checked.',
    ],
  },
  trace: {
    title: 'Trace waterfall',
    summary:
      'A request split into queue, model and tool spans on a shared timeline. The critical path is the total time the caller waits.',
    howToUse: [
      'Set Queue duration, Model duration and Tool duration.',
      'Tick Model and tool spans overlap to run the tool alongside the model.',
      'Compare the bars and the Critical path figure.',
    ],
    whatToNotice: [
      'Run in sequence, the critical path is the sum of all three spans: 1450 ms at the defaults.',
      'With overlap it becomes queue plus the longer of model and tool, so shortening the shorter span changes nothing.',
      'Queue time adds to every request, whatever the model and tool do.',
    ],
  },
  cost: {
    title: 'Token cost calculator',
    summary:
      'Prices a call from input and output token counts at synthetic rates, then divides by the success rate to get the cost of each successful outcome.',
    howToUse: [
      'Set Input tokens and Output tokens.',
      'Lower Successful attempts per 100.',
      'Compare Per call with Per successful outcome.',
    ],
    whatToNotice: [
      'Output tokens cost four times as much as input tokens, so a long answer can outweigh a long prompt.',
      'Halving the success rate doubles the cost per successful outcome while the per-call cost stays the same.',
    ],
  },
  release: {
    title: 'Release regression gate',
    summary:
      'A simple gate that compares a candidate with a baseline. The release goes on to review only if the candidate does not regress and no severe policy failure is found.',
    howToUse: [
      'Set Baseline successes per 100 and Candidate successes per 100.',
      'Read the Delta and the gate decision.',
      'Tick Severe policy regression detected.',
    ],
    whatToNotice: [
      'Any negative delta blocks the release, even by one point.',
      'A severe policy regression blocks the release however much better the candidate scores.',
      'A tie passes, because the gate checks only for regression, not improvement.',
    ],
  },
};

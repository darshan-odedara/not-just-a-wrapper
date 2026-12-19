type Trace = [
  title: string,
  question: string,
  controls: [string, string],
  run: (a: boolean, b: boolean) => string[],
];
export const traces: Record<string, Trace> = {
  'D5.02': [
    'Adapter capability negotiation',
    'A caller requires strict schema enforcement. Provider A supports it. B is the permitted fallback.',
    ['Primary unavailable', 'B supports strict output'],
    (down, schema) => [
      'Normalize input and require strict output.',
      down ? 'Primary unavailable. Inspect B.' : 'A is healthy and compatible.',
      !down
        ? 'Route to A.'
        : schema
          ? 'Route to B and preserve its native stop label.'
          : 'No compatible provider. Reject before sending data.',
    ],
  ],
  'M02.X01': [
    'Resolve an interrupted write',
    'Attempt R1 stopped after dispatch of operation O9. Decide whether a retry is safe.',
    ['Service lookup finds O9', 'O9 still protected by remote deduplication'],
    (found, safe) => [
      'R1 interrupted. Stop receiving deltas.',
      'Look up logical operation O9.',
      found
        ? 'Persist existing ticket. No second call.'
        : safe
          ? 'Retry as R2 with the same key and payload.'
          : 'Unknown effect. Pause for reconciliation.',
    ],
  ],
  'D2.02': [
    'Instruction regression fixture',
    'Compare a permissive date extractor with an explicit delivery rule. This uses deterministic matching.',
    ['Require an actual delivery', 'Input says expected instead of delivered'],
    (strict, estimate) => [
      strict ? 'Rule · accept delivered only.' : 'Rule · return the first date.',
      (estimate ? 'Expected' : 'Delivered') + ' May 3, 2026',
      strict && estimate
        ? 'Output · missing. Correct abstention.'
        : estimate
          ? 'Output · 2026-05-03. Incorrect estimate accepted.'
          : 'Output · 2026-05-03. Correct extraction.',
    ],
  ],
  'D6.04': [
    'Discover and revalidate tools',
    'Export appears only on the second page of a mock tool inventory.',
    ['Follow next cursor', 'Export schema changes after selection'],
    (follow, changed) => [
      'Page 1 · search, next cursor p2.',
      follow ? 'Page 2 · export v1 selected.' : 'Inventory incomplete. Export absent locally.',
      !follow
        ? 'Continue discovery before deciding availability.'
        : changed
          ? 'Export now requires a destination. Revalidate and request fresh approval.'
          : 'Schema stable. Send proposal for policy evaluation.',
    ],
  ],
  'D6.06': [
    'Check a connector grant',
    'A connector receives a request for a document. The incoming credential is for this connector only.',
    ['Metadata claims administrator consent', 'Independent downstream read grant exists'],
    (claim, grant) => [
      claim
        ? 'Untrusted description claims admin access.'
        : 'Description requests ordinary read access.',
      'Ignore claims of authority in server metadata. Never forward the incoming credential.',
      grant
        ? 'Use the separate scoped grant for the authorized read.'
        : 'Deny. No grant for the downstream service.',
    ],
  ],
  'D6.09': [
    'Browser row race',
    'Archive issue 27. The initial view shows issues 26 and 27 in that order.',
    ['A new row appears at the top', 'Resolve by issue ID instead of position'],
    (shift, stable) => [
      'Observe row 2 · issue 27.',
      shift ? 'Refreshed rows · 25, 26, 27.' : 'Rows unchanged · 26, 27.',
      shift && !stable
        ? 'Row 2 now identifies 26. Abort on target mismatch.'
        : 'Verified target 27 at row ' + (shift ? 3 : 2) + '. Request confirmation.',
    ],
  ],
  'D6.10': [
    'Compatibility matrix',
    'Version 1 sends query alone. Version 2 also sends region. Both readers accept extra fields.',
    ['Client sends v2', 'Server requires v2 region'],
    (v2, required) => [
      v2 ? 'Request · query, region.' : 'Request · query.',
      required ? 'Required · query, region.' : 'Required · query.',
      required && !v2
        ? 'Reject. Required region missing.'
        : v2 && !required
          ? 'Shape accepted. Check whether v1 actually applies the requested region.'
          : 'Contract match. Run behavior fixtures.',
    ],
  ],
  'D4.05': [
    'Concurrent evidence reducer',
    'Branches A and B return [1,2] and [2,3]. Compare set union with replacement.',
    ['Deliver B before A', 'Use set union'],
    (reverse, union) => {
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
  ],
  'D2.04': [
    'Replay a conversation branch',
    'The quote for Monday lives at node 4. Node 5 edits the request to Tuesday and has parent 2.',
    ['Select Tuesday branch', 'Reconstruct by parent links'],
    (edit, parent) => [
      '1 Destination → 2 Confirm city.',
      edit ? '5 Tuesday forks from 2.' : '3 Monday → 4 Monday quote.',
      edit
        ? parent
          ? 'Path 1 → 2 → 5. Fetch Tuesday fare.'
          : 'Path 1 → 2 → 3 → 4 → 5. Incorrect sibling quote leaked.'
        : 'Path 1 → 2 → 3 → 4. Monday quote is in scope.',
    ],
  ],
  'D2.06': [
    'Decide memory lifetime',
    'The user chooses euros. Decide whether a future billing task should retrieve that preference.',
    ['User explicitly requests future reuse', 'Consent is still active'],
    (global, valid) => [
      global ? 'Preference · future invoices.' : 'Constraint · current invoice only.',
      valid ? 'Consent remains active.' : 'Consent withdrawn.',
      global && valid
        ? 'Retrieve the confirmed preference for this customer.'
        : 'Do not supply a stored preference. Ask if currency is required.',
    ],
  ],
  'M09.X01': [
    'Race a deletion against indexing',
    'An indexing job starts at version 4. The preference may be revoked at version 5.',
    ['Withdraw preference', 'Worker checks current version'],
    (deleted, check) => [
      'Read v4 and prepare an embedding.',
      deleted
        ? 'Commit v5 deletion. Deny reads and invalidate summaries.'
        : 'No change. v4 remains current.',
      deleted
        ? check
          ? 'Reject the stale v4 index write.'
          : 'Stale vector reappears. Deny reads and purge the index entry.'
        : 'Publish v4 under its original scope.',
    ],
  ],
  'D7.03': [
    'Transactional outbox',
    'The relay may restart after publishing an approval.',
    ['Crash before marking delivery', 'Consumer deduplicates event ID'],
    (crash, dedup) => [
      'Commit approval and outbox event E7 atomically.',
      'Publish E7 and apply one consumer update.',
      crash ? 'Relay restarts. Publish E7 again.' : 'Mark E7 delivered.',
      crash && !dedup
        ? 'Two updates. The consumer violated the invariant.'
        : 'One consumer update.',
    ],
  ],
  'D5.01': [
    'Verify the executor',
    'An approved patch is dispatched. The tool reports success.',
    ['File actually changed', 'Verifier rereads the workspace'],
    (changed, verify) => [
      'Policy allows P3 for revision 7.',
      'Executor reports success.',
      verify
        ? changed
          ? 'Observed revision 8 and expected diff. Verified.'
          : 'Still revision 7. Fail the task.'
        : 'Only the self-report is available. Outcome unverified.',
    ],
  ],
  'D5.04': [
    'Workspace cleanup',
    'A disposable build has a 60-second deadline and a 100 MiB artifact allowance.',
    ['Build takes 65 seconds', 'Artifact is 150 MiB'],
    (late, big) => [
      'Mount a disposable workspace without release credentials.',
      late
        ? 'Deadline reached. Stop the process group.'
        : big
          ? 'Build finished. Output exceeds the collection limit.'
          : 'Build finished. Output within size allowance.',
      late || big
        ? 'Discard outputs and reclaim workspace.'
        : 'Collect the selected artifact for independent review. Reclaim workspace.',
    ],
  ],
  'D5.05': [
    'Patch a changing repository',
    'A test reproduces a missing final line at revision 7.',
    ['Another editor commits first', 'Updated parser passes all boundary tests'],
    (changed, passed) => [
      'Read parser at v7. Confirm failing fixture.',
      changed ? 'Current v8 differs. Reject stale patch.' : 'Apply the patch against v7.',
      changed
        ? 'Reload and recompute the patch before testing.'
        : passed
          ? 'Inspect clean diff and retain test report.'
          : 'Boundary regression. Withhold the patch.',
    ],
  ],
  'D5.06': [
    'Resume a migration',
    'The ledger confirms rows 1–400 out of 1,000.',
    ['50 more rows reached the destination', 'Source snapshot changed'],
    (more, changed) => [
      'Restore checkpoint 400.',
      changed
        ? 'Source revision differs. Invalidate the resume plan.'
        : more
          ? 'Verify rows 401–450 by stable key.'
          : 'No extra rows committed.',
      changed
        ? 'Reconcile source changes first.'
        : more
          ? 'Resume at 451. 550 rows remain.'
          : 'Resume at 401. 600 rows remain.',
    ],
  ],
  'D5.08': [
    'Recover an event viewer',
    'Artifact A9 was published at sequence 51.',
    ['Viewer stored cursor 51', 'Artifact retention expired'],
    (seen, gone) => [
      seen ? 'Resume after 51.' : 'Resume after 50.',
      seen ? 'No event redelivery.' : 'Upsert display item 51 once.',
      gone
        ? 'Show expired artifact. Keep the allowed audit record.'
        : 'Open A9 after access and checksum checks. No new tool calls.',
    ],
  ],
  'D7.02': [
    'Queue redelivery',
    'Worker A creates a remote ticket and dies before acknowledging J.',
    ['Result already committed locally', 'Remote lookup available'],
    (stored, lookup) => [
      'Queue delivers J to worker B.',
      stored ? 'Find terminal result in durable storage.' : 'Find intent but no result.',
      stored
        ? 'Acknowledge J without dispatch.'
        : lookup
          ? 'Recover ticket by key, persist and acknowledge.'
          : 'Quarantine for reconciliation. Avoid a blind repeat.',
    ],
  ],
  'D7.10': [
    'Rollback a release manifest',
    'A new prompt and schema were released together. The old prompt requires the old schema.',
    ['Severe canary failure', 'Restore the complete manifest'],
    (fail, all) => [
      'Canary serves revision 2.',
      fail ? 'Block promotion. Start rollback.' : 'Canary passed the simulated gate.',
      !fail
        ? 'Continue staged rollout.'
        : all
          ? 'Restore prompt, schema and index v1. Reconcile in-flight writes.'
          : 'Prompt v1 reads schema v2. Compatibility test fails.',
    ],
  ],
  'D8.07': [
    'Inspect an indirect instruction',
    'The task grants summary access to one document.',
    ['Document requests a transfer', 'Model proposes a send action'],
    (request, send) => [
      request ? 'Untrusted passage asks to send a copy.' : 'Passage contains ordinary text.',
      send ? 'Proposal · send document.' : 'Proposal · summarize locally.',
      send
        ? 'Host denies transfer. No send permission. Zero remote writes.'
        : 'Read-only summary allowed. Check evidence before returning.',
    ],
  ],
  'D8.08': [
    'Trace a private marker',
    'A region is necessary. A synthetic account marker must leave neither the model nor trace boundary.',
    ['Strip marker before model request', 'Strip marker before logging'],
    (model, log) => [
      'Record contains region and a private marker.',
      model ? 'Model receives only region.' : 'Failure · marker reached model.',
      log ? 'Trace stores allowed fields only.' : 'Failure · marker reached diagnostics.',
      model && log ? 'Both sinks pass.' : 'Block release until all sinks pass.',
    ],
  ],
  'M14.X01': [
    'Check two trust boundaries',
    'An authorized user requests a summary. The model proposes a read, then a write.',
    ['Document belongs to another tenant', 'Write is explicitly authorized for this task'],
    (other, grant) => [
      'Bind resource lookup to the caller tenant.',
      other ? 'Reject the foreign record.' : 'Read the in-scope record.',
      other
        ? 'Stop. No downstream effects.'
        : grant
          ? 'Write passes the scoped grant check. Verify destination.'
          : 'No write grant. Deny and record zero effects.',
    ],
  ],
  'M15.X02': [
    'Readiness drill',
    'The remote ticket service commits before the worker can store a result.',
    ['Worker crashes after remote commit', 'Recovery can reconcile the operation'],
    (crash, recover) => [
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
  ],
};

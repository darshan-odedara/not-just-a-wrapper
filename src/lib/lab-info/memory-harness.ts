import type { Measurement, Scenario } from './simulation';

export const lineage: Scenario = {
  title: 'Replay a conversation branch',
  summary:
    'The quote for Monday lives at node 4. Node 5 edits the request to Tuesday and has parent 2.',
  howToUse: [
    'Edit the request to Tuesday and follow the fork.',
    'Rebuild by parent links and check which quote disappears.',
  ],
  whatToNotice: [
    'Message 5 points to message 2.',
    'Sorting by time alone includes an unrelated sibling.',
  ],
  controls: ['Select Tuesday branch', 'Reconstruct by parent links'],
  run: (edit, parent) => [
    '1 Destination → 2 Confirm city.',
    edit ? '5 Tuesday forks from 2.' : '3 Monday → 4 Monday quote.',
    edit
      ? parent
        ? 'Path 1 → 2 → 5. Fetch Tuesday fare.'
        : 'Path 1 → 2 → 3 → 4 → 5. Incorrect sibling quote leaked.'
      : 'Path 1 → 2 → 3 → 4. Monday quote is in scope.',
  ],
};

export const lifetime: Scenario = {
  title: 'Decide memory lifetime',
  summary:
    'The user chooses euros. Decide whether a future billing task should retrieve that preference.',
  howToUse: [
    'Allow future reuse while leaving consent withdrawn.',
    'Restore consent and compare both invoice scopes.',
  ],
  whatToNotice: [
    'The original scope limits all later retrieval.',
    'Revocation overrides the earlier preference.',
  ],
  controls: ['User explicitly requests future reuse', 'Consent is still active'],
  run: (global, valid) => [
    global ? 'Preference: future invoices.' : 'Constraint: current invoice only.',
    valid ? 'Consent remains active.' : 'Consent withdrawn.',
    global && valid
      ? 'Retrieve the confirmed preference for this customer.'
      : 'Do not supply a stored preference. Ask if currency is required.',
  ],
};

export const outbox: Scenario = {
  title: 'Transactional outbox',
  summary: 'The relay may restart after publishing an approval.',
  howToUse: [
    'Crash the relay before it records delivery.',
    'Enable duplicate detection and compare the consumer history.',
  ],
  whatToNotice: [
    'Approval and E7 are saved in one transaction.',
    'A single saved event can still arrive twice.',
  ],
  controls: ['Crash before marking delivery', 'Consumer deduplicates event ID'],
  run: (crash, dedup) => [
    'Commit approval and outbox event E7 atomically.',
    'Publish E7 and apply one consumer update.',
    crash ? 'Relay restarts. Publish E7 again.' : 'Mark E7 delivered.',
    crash && !dedup ? 'Two updates. The consumer violated the invariant.' : 'One consumer update.',
  ],
};

export const deletion: Scenario = {
  title: 'Race a deletion against indexing',
  summary: 'An indexing job starts at version 4. The preference may be revoked at version 5.',
  howToUse: [
    'Withdraw the preference after the worker reads it.',
    'Require a version check before publication.',
  ],
  whatToNotice: [
    'An old copy can outlive its source.',
    'The read path must still enforce revocation while indexes catch up.',
  ],
  controls: ['Withdraw preference', 'Worker checks current version'],
  run: (deleted, check) => [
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
};

export const verifier: Scenario = {
  title: 'Verify the executor',
  summary: 'An approved patch is dispatched. The tool reports success.',
  howToUse: [
    'Run the verifier while the file is unchanged.',
    'Change the file and compare the verdict with verification off.',
  ],
  whatToNotice: [
    'The tool reports success in every run.',
    'Only the reread can establish the expected change.',
  ],
  controls: ['File actually changed', 'Verifier rereads the workspace'],
  run: (changed, verify) => [
    'Policy allows P3 for revision 7.',
    'Executor reports success.',
    verify
      ? changed
        ? 'Observed revision 8 and expected diff. Verified.'
        : 'Still revision 7. Fail the task.'
      : 'Only the self-report is available. Outcome unverified.',
  ],
};

export const cleanup: Scenario = {
  title: 'Workspace cleanup',
  summary:
    'A build requests 45 seconds and 80 MiB by default. Its limits are 60 seconds and 100 MiB. The chart shows requested resources before enforcement.',
  howToUse: [
    'Run past the deadline and inspect the cleanup path.',
    'Finish on time with an oversized artifact.',
  ],
  whatToNotice: [
    'A timeout prevents collection even when the artifact fits.',
    'The disposable workspace is reclaimed on every path.',
  ],
  controls: ['Build takes 65 seconds', 'Artifact is 150 MiB'],
  run: (late, big) => [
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
};

export const patch: Scenario = {
  title: 'Patch a changing repository',
  summary: 'A test reproduces a missing final line at revision 7.',
  howToUse: [
    'Change the base revision before applying the patch.',
    'Return to v7 and run both boundary test outcomes.',
  ],
  whatToNotice: [
    'A stale patch stops before the test gate.',
    'Applying cleanly cannot prove the last line is preserved.',
  ],
  controls: ['Another editor commits first', 'Updated parser passes all boundary tests'],
  run: (changed, passed) => [
    'Read parser at v7. Confirm failing fixture.',
    changed ? 'Current v8 differs. Reject stale patch.' : 'Apply the patch against v7.',
    changed
      ? 'Reload and recompute the patch before testing.'
      : passed
        ? 'Inspect clean diff and retain test report.'
        : 'Boundary regression. Withhold the patch.',
  ],
};

export const resume: Scenario = {
  title: 'Resume a migration',
  summary: 'The ledger confirms rows 1–400 out of 1,000.',
  howToUse: [
    'Let 50 more rows reach the destination.',
    'Change the source snapshot and compare the resume point.',
  ],
  whatToNotice: [
    'Offsets count completed rows. The next row is one higher.',
    'A checkpoint only describes the snapshot it was taken against.',
  ],
  controls: ['50 more rows reached the destination', 'Source snapshot changed'],
  run: (more, changed) => [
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
};

export const viewer: Scenario = {
  title: 'Recover an event viewer',
  summary: 'Artifact A9 was published at sequence 51.',
  howToUse: ['Move the saved cursor from 50 to 51.', 'Expire the artifact and replay the event.'],
  whatToNotice: [
    'The event can survive after the file expires.',
    'Rebuilding the view never reruns the original tool.',
  ],
  controls: ['Viewer stored cursor 51', 'Artifact retention expired'],
  run: (seen, gone) => [
    seen ? 'Resume after 51.' : 'Resume after 50.',
    seen ? 'No event redelivery.' : 'Upsert display item 51 once.',
    gone
      ? 'Show expired artifact. Keep the allowed audit record.'
      : 'Open A9 after access and checksum checks. No new tool calls.',
  ],
};

export const epoch: Measurement = {
  title: 'Lease and stale writer race',
  summary:
    'Last renewal at 10 s. A worker pauses at 12 s. A replacement claims the job one second after expiry.',
  howToUse: [
    'Set a 30 second lease and a 28 second pause.',
    'Increase the pause by one second to see the replacement claim.',
  ],
  whatToNotice: [
    'Validity ends exactly at expiry.',
    'There is one second with no valid owner before epoch 8.',
  ],
  axes: [
    ['Lease duration (s)', 30, 5, 60],
    ['Pause duration (s)', 35, 1, 80],
  ],
  run: (lease, pause) => [
    ['Lease expires', 10 + lease, 's'],
    ['Original worker resumes', 12 + pause, 's'],
    pause + 12 >= 11 + lease
      ? 'Reject epoch 7. A replacement has already claimed the job.'
      : pause + 12 >= 10 + lease
        ? 'Expired. Do not commit even before replacement.'
        : 'Epoch 7 remains valid at resume.',
  ],
};

export const reads: Measurement = {
  title: 'Targeted versus full-file reads',
  summary:
    'Four edits, 60,000 bytes per file. A narrow read that misses context requires a full reread.',
  howToUse: [
    'Try four narrow reads with no misses.',
    'Add one full reread at a time until the advantage disappears.',
  ],
  whatToNotice: [
    'The first read still costs bytes even when it misses.',
    'A lower transfer total says nothing about patch correctness.',
  ],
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
};

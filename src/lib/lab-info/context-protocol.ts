import type { LabInfo } from '../lab-types';

export const info: Record<string, LabInfo> = {
  context: {
    title: 'Context budget allocator',
    summary:
      'A context window has to hold the required blocks, the optional blocks you choose, and room for the answer. The lab adds them up against the limit so you can see what has to give.',
    howToUse: [
      'Move the Context limit slider to set the window size.',
      'Move the Output reserve slider to set how many tokens stay free for the reply.',
      'Tick or untick the optional blocks: Retrieved evidence, Recent history and Old conversation.',
    ],
    whatToNotice: [
      'The defaults are over budget by 428 tokens, because the output reserve counts against the same limit as the prompt.',
      'Trusted instructions, Current task and Tool schemas are locked on, so the only levers are optional blocks, the reserve and the limit.',
      'Old conversation is the largest block at 1300 tokens, so it is usually the first thing to drop.',
    ],
  },
  compact: {
    title: 'Compaction fact checklist',
    summary:
      'When a long session is compacted into a handoff, some facts must survive or the next step goes wrong. The lab checks whether your handoff keeps the four critical facts.',
    howToUse: [
      'Tick the facts you want to keep in the handoff.',
      'Read the Handoff summary to see what the next agent would receive.',
    ],
    whatToNotice: [
      'Dropping any one of run ID, branch, test outcome or pending approval makes the status say critical information was lost.',
      'Old repeated logs can be left out with no loss, which is the point of compaction.',
    ],
  },
  skills: {
    title: 'Skill disclosure budget',
    summary:
      'With progressive disclosure, only short skill metadata is always loaded and full instructions load when a skill is activated. The lab compares that cost with loading every skill in full.',
    howToUse: [
      'Move the Activated skills slider from 0 to 100.',
      'Compare the With disclosure figure against the fixed With all detail figure.',
    ],
    whatToNotice: [
      'With nothing activated you still pay 4000 tokens for the metadata of 100 skills.',
      'Each activated skill adds 1500 tokens, so only at 100 activated skills does disclosure cost as much as loading everything.',
    ],
  },
  isolation: {
    title: 'Scoped worker',
    summary:
      'A worker agent should carry the tenant scope it was given and refuse documents from any other tenant. The lab shows the request path and whether the worker returns the document.',
    howToUse: [
      'Pick the Worker tenant.',
      'Pick the Requested document tenant.',
    ],
    whatToNotice: [
      'The request is allowed only when both tenants match.',
      'Any mismatch is denied as a cross-tenant request, whichever direction it goes.',
    ],
  },
  cache: {
    title: 'Cache key inspector',
    summary:
      'Prefix caching and response caching depend on different parts of the request. The lab shows which inputs must match for each kind of reuse.',
    howToUse: [
      'Toggle Stable prompt prefix, Same request content and Same policy version.',
      'Read the Prefix computation and Versioned response results.',
    ],
    whatToNotice: [
      'Prefix computation is eligible for reuse whenever the prompt prefix is stable, even if the request content differs.',
      'A versioned response hit needs all three switches on, so changing the policy version alone turns it into a miss.',
    ],
  },
  eval: {
    title: 'Context quality ablation',
    summary:
      'In this simple model an answer succeeds only if the evidence is retrieved and the model then uses it correctly. The two rates multiply, so a weak step limits the whole pipeline.',
    howToUse: [
      'Move the Evidence recall slider.',
      'Move the Conditional generation success slider.',
      'Read the expected total success under the sliders.',
    ],
    whatToNotice: [
      'The defaults of 75% and 85% give only 63.8% overall, lower than either step alone.',
      'Raising generation to 100% cannot lift the total above the recall value.',
    ],
  },
  protocol: {
    title: 'MCP revision and message sequence',
    summary:
      'The modern MCP revision sends version and capability metadata with each request, while the legacy revision negotiates them once in a handshake. The lab steps through both message sequences.',
    howToUse: [
      'Choose a Revision and a Transport.',
      'Press Next message to advance one step, and Reset to start over.',
      'Untick Server supports requested revision and step through again.',
    ],
    whatToNotice: [
      'The legacy sequence spends three messages on initialize before the first tool call.',
      'With an unsupported revision the sequence stops at the third message and the status says invocation is blocked.',
      'The transport changes only the framing line, not the order of messages.',
    ],
  },
  auth: {
    title: 'Authorization claim inspector',
    summary:
      'A valid signature is not enough: the resource server must also check who issued the token, who it is for, what it allows and whether it has expired. The lab shows the decision for each combination.',
    howToUse: [
      'Choose an Issuer, an Audience and a Scope.',
      'Tick Token expired to simulate an old token.',
    ],
    whatToNotice: [
      'Access is allowed only with trusted-idp, docs-api, read and an unexpired token.',
      'Changing any single claim flips the result to DENY.',
    ],
  },
  webhook: {
    title: 'Bounded action and duplicate delivery',
    summary:
      'Event deliveries can repeat, so an action handler needs both an approval check and deduplication by operation ID. The lab counts deliveries against the effects they cause.',
    howToUse: [
      'Tick Exact synthetic action approved.',
      'Press Deliver action event several times.',
      'Untick Deduplicate operation ID and deliver again.',
    ],
    whatToNotice: [
      'Without approval, effects stay at 0 however many events arrive.',
      'With deduplication on, effects never go above 1; with it off, every delivery repeats the effect.',
    ],
  },
  rpc: {
    title: 'Request and response correlation',
    summary:
      'JSON-RPC matches each response to its request by ID, and a notification has no ID so it never gets a reply. The lab shows the request and response bodies and what the client concludes.',
    howToUse: [
      'Untick Method registered to make the server return an error.',
      'Tick Inject unrelated response ID to send back the wrong ID.',
      'Tick Send a notification without an ID to drop the ID from the request.',
    ],
    whatToNotice: [
      'A response with ID 8 does not resolve request 7, which stays pending.',
      'An unknown method still gets a reply with error -32601, unless the request was a notification.',
    ],
  },
  a2a: {
    title: 'Report request and follow-up',
    summary:
      'An A2A task moves through states such as working and input required until it completes or is canceled. The lab walks one report task through a clarification round.',
    howToUse: [
      'Press the main button to move the task forward, starting with Send message M1.',
      'Press Repeat status at any point to replay the latest snapshot.',
      'Press Cancel task while work is pending, or untick Agent Card advertises streaming.',
    ],
    whatToNotice: [
      'Without streaming in the Agent Card the client sends no request at all.',
      'Once the task is completed or canceled it is closed and Cancel task is disabled.',
      'A repeated status is ignored and does not start new work.',
    ],
  },
};

import { useEffect, useState } from 'react';
type Source = { title: string; url: string; version: string };
const evidence: Record<string, [string, string, string]> = {
  'langchain-ai/langgraph': [
    'StateGraph',
    'The graph declares state and update boundaries.',
    'Compile with a checkpoint store. Kill a worker immediately after an update and verify the restored version.',
  ],
  'openai/openai-agents-python': [
    'Runner',
    'The runner accepts the starting agent and input.',
    'Interrupt a handoff. Check which agent owns the resumed run and whether tools are invoked again.',
  ],
  'anthropics/claude-agent-sdk-python': [
    'query',
    'An asynchronous iterator passes messages from the client.',
    'Close the consumer during a tool call. Check whether cancellation reaches the underlying process.',
  ],
  'huggingface/smolagents': [
    'MultiStepAgent',
    'The agent exposes a multi-step execution abstraction.',
    'Stop on a step limit. Compare the recorded actions with effects in the environment.',
  ],
  'google/adk-python': [
    'Runner',
    'A runner coordinates an invocation with session state.',
    'Deliver a late function response on a sibling branch and inspect the active session.',
  ],
  'pydantic/pydantic-ai': [
    '_install_run_dispatch',
    'The agent installs per-run capability and event dispatch.',
    'Run two agents with different capabilities. Check that one cannot receive the other’s tools.',
  ],
  'openai/codex': [
    'ToolRouter',
    'The router connects tool names to a dispatch mechanism.',
    'Inspect parallel-call eligibility. Follow the selected handler to find the actual permission check.',
  ],
  'OpenHands/OpenHands': [
    'useWorkspaceSession',
    'The client queries workspace session information.',
    'Disconnect the client and check the runtime separately. A restored workspace link cannot prove that an in-flight write resumed.',
  ],
  'anomalyco/opencode': [
    'prepare',
    'A prompt is prepared before its attachments are materialized.',
    'Change an attachment between selection and submission. Verify the revision and resource boundary used during materialization.',
  ],
  'cline/cline': [
    'createCliCore',
    'CLI code delegates session operations to a core instance.',
    'Restart with only a session ID. Compare the stored transcript with durable execution state.',
  ],
  'Aider-AI/aider': [
    'Coder',
    'The coder abstraction selects an edit implementation.',
    'Run the same stale patch through two edit formats. Compare rejection, resulting diff and retry cost.',
  ],
};
export default function SourceLab({ sources }: { sources: Source[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [left, setLeft] = useState(0),
    [right, setRight] = useState(1);
  return (
    <fieldset disabled={!ready} className="figure min-w-0">
      <div className="eyebrow">Implementation comparison · pinned Git snapshots</div>
      <h2 className="section-title my-2">Compare two source boundaries</h2>
      <p>
        Choose two repositories. Follow the linked symbols and distinguish what the code establishes
        from what requires an execution test.
      </p>
      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {[left, right].map((selected, i) => {
          const source = sources[selected];
          const repo = source.title.split(' / ')[0];
          const [symbol, fact, probe] = evidence[repo];
          return (
            <div
              key={i}
              className="min-w-0 rounded-[12px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4"
            >
              <label className="block">
                <span className="text-xs mono uppercase tracking-[0.06em] muted">
                  Repository {i + 1}
                </span>
                <select
                  className="field mt-1.5"
                  value={selected}
                  onChange={(e) => (i ? setRight : setLeft)(Number(e.target.value))}
                >
                  {sources.map((entry, j) => (
                    <option key={entry.url} value={j} disabled={j === (i ? left : right)}>
                      {entry.title.split(' / ')[0]}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mono text-sm my-3">
                <a className="text-link font-medium" href={source.url}>
                  {symbol}
                </a>{' '}
                <span className="muted">· {source.version}</span>
              </p>
              <p className="text-sm leading-relaxed">{fact}</p>
              <p className="mt-3 text-sm leading-relaxed bg-[var(--color-accent-tint)] border border-[var(--color-rule)] p-3 rounded-[10px]">
                {probe}
              </p>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

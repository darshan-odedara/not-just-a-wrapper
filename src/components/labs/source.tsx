import { useState } from 'react';
import { LabFrame } from './ui';

type Source = { title: string; url: string; version: string };
const evidence: Record<string, [symbol: string, fact: string, probe: string]> = {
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

// Two pinned repositories side by side: what the linked code establishes, and what still
// needs an execution test. Lesson-bound, because the sources come from the lesson's references.
export default function SourceLab({ sources }: { sources: Source[] }) {
  const [left, setLeft] = useState(0),
    [right, setRight] = useState(1);
  return (
    <LabFrame
      id="source"
      title="Compare two source boundaries"
      label="Implementation comparison from pinned Git snapshots"
      intro="Choose two repositories. Follow the linked symbols and distinguish what the code establishes from what requires an execution test."
    >
      <div className="lab-columns">
        {[left, right].map((selected, i) => {
          const source = sources[selected];
          const repo = source.title.split(' / ')[0];
          const [symbol, fact, probe] = evidence[repo];
          return (
            <div key={i} className="min-w-0">
              <label className="block">
                <span className="text-sm muted">Repository {i + 1}</span>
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
              <p className="text-sm my-3">
                <a className="text-link font-medium mono" href={source.url}>
                  {symbol}
                </a>{' '}
                <span className="muted">at {source.version}</span>
              </p>
              <p className="text-sm leading-relaxed">{fact}</p>
              <p className="lab-note">{probe}</p>
            </div>
          );
        })}
      </div>
    </LabFrame>
  );
}

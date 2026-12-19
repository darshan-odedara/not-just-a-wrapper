# Not Just A Wrapper

> An interactive textbook for applied AI systems engineering — from model APIs to production agent harnesses.

Curriculum edition: December 2026. Audience: software engineers familiar with backend development, Python or Java/C#, HTTP, Git and databases. Target: independent design, implementation, evaluation and operation of reliable AI systems. This is a curriculum and implementation contract for Codex, not a claim that the website or all its lessons have already been built.

## 0. Instructions to Codex

Build a complete study website, not a landing page or a collection of links. Treat every numbered lesson below as a separate content unit with a permanent ID. Expand each seed explanation into original, self-contained textbook material. External reading is supplementary, never a substitute for explanations. Work in vertical slices: establish the shell and content schema, implement one complete module, test it, then implement the remaining modules. Keep a coverage manifest; do not silently omit lessons or mark placeholders complete. Do not stop after scaffolding. If execution limits require multiple sessions, persist a task ledger and resume from it.

### Learning experience

Every lesson must contain: prerequisites; measurable objectives; intuition; precise definitions; mechanism step by step; worked numerical or engineering example; runnable code where relevant; an interactive visualization with meaningful controls; failure modes and tradeoffs; production relevance; 3–5 retrieval-practice questions with explanations; one practical exercise with acceptance criteria and a solution revealed on demand; references with publication/version and verification date; summary and next lesson. Use simple English, define acronyms, distinguish analogy from actual mechanism. Show observed tool calls and state transitions, not invented private model reasoning. Use Python for backend examples and TypeScript for browser simulations. Add C# or Java parallels only where they clarify a concept.

### Website architecture and UX

- Default stack (a recommendation, not a requirement): Next.js App Router, TypeScript, MDX, Tailwind CSS, React, Zod, KaTeX, Shiki, SVG/D3, React Flow for graphs, React Three Fiber/Three.js only where spatial reasoning benefits. Use current stable compatible versions, lock dependencies and record them. Avoid unnecessary backend or paid services.
- Routes: `/`, `/learn/[domain]/[lesson]`, `/roadmap`, `/playground`, `/projects`, `/review`, `/resources`, `/settings`. Home shows continue-learning, progress, next review and domain map. Lesson layout has collapsible curriculum navigation, readable main column, optional right-side outline. Mobile navigation must be usable. Search lesson titles, body and glossary. Support dark/light themes, keyboard navigation and deep links.
- Visual identity: editorial technical textbook, restrained neutral palette with one accent per domain, generous whitespace, legible code, no gratuitous gradients or decorative 3D. Diagrams must label units, direction, state and assumptions. Use original SVG and procedural graphics, not copyrighted textbook illustrations. Every animation has play/pause, step, reset, speed, reduced-motion mode and a textual equivalent. Every slider changes actual simulation state. Seed random demos for reproducibility. Clearly label synthetic traces and simplified models. Never imply a toy embedding projection is the actual high-dimensional geometry.
- Content schema: domainId, lessonId, slug, title, level, prerequisites[], objectives[], estimatedMinutes, bodyMDX, glossary[], visualizationIds[], lab, quiz[], references[], lastReviewed, contentVersion. References include URL, author/org, title, type, publishedAt if known, verifiedAt, version and status. Stable IDs survive reordering. Validate references and prerequisite graph at build time; reject duplicate IDs and cycles.
- Progress schema: lessonId, status (not_started/in_progress/completed), lastVisitedAt, quizAttempts, bestScore, labStatus, confidence, notes, bookmarks, nextReviewAt, contentVersion. Store locally in IndexedDB with schema migrations; export/import JSON, validate imports, provide reset with confirmation. Optional authenticated sync only if explicitly requested later. No telemetry by default. Completion requires explicit user action; mastery is separate (quiz >=80% and lab passed or self-attested). Domain progress = completed required lessons / total required lessons; overall progress uses all required lessons, not average of domain percentages. Show optional lessons separately. Review queue uses simple configurable 1/3/7/14/30-day intervals; failed recall resets interval. Never claim this is a validated adaptive learning algorithm.
- Playground defaults to deterministic mock providers; real API calls optional via server-side proxy, environment variables, explicit cost cap, cancellation and no secrets in client bundle. Never execute arbitrary learner code on the web server. Provide downloadable local lab scripts or isolated execution with strict resource limits. No real external side effects in demonstrations.
- Tests: schema validation, all routes, prerequisite navigation, progress persistence/reload/export/import, quiz scoring, animation controls, keyboard/accessibility, responsive layouts, no console errors, code snippets tested against pinned versions, no broken internal links. Use Playwright and unit tests. Run lint/typecheck/build. Report unverified references, unfinished lessons and test failures honestly.

## 1. Curriculum map and pace

15 modules, 88 required lessons. Original D-prefixed lesson IDs are retained as stable identifiers, not module membership. New lessons use M-prefixed IDs. Module membership is determined by the containing heading. No equal-size quota. Suggested first pass: 6–9 months at 8–10 hours/week; mastery and capstone may take longer. Security and evaluation begin with the first lab. Review Python typing, asyncio, HTTP, SQL, Git, Docker and basic probability as needed.

| Module | Focus | Required lessons |
|---|---|---:|
| M01 | Foundation Models & LLM Internals | 6 |
| M02 | Model APIs & Inference Engineering | 6 |
| M03 | Prompt & Context Engineering | 8 |
| M04 | Embeddings, Search & Retrieval | 6 |
| M05 | RAG & Knowledge Engineering | 5 |
| M06 | Tool Calling & AI Protocols | 11 |
| M07 | Agent Fundamentals & Design Patterns | 4 |
| M08 | Workflow & Multi-Agent Orchestration | 5 |
| M09 | Agent Memory & State Management | 5 |
| M10 | Harness & Runtime Engineering | 9 |
| M11 | AI Infrastructure & Distributed Systems | 5 |
| M12 | AI Evaluation & Benchmarking | 7 |
| M13 | Observability, Reliability & Optimization | 4 |
| M14 | AI Security, Safety & Governance | 4 |
| M15 | Production AI Architecture & Capstone | 3 |

Suggested sequence: M01–M03 (model interaction); M04–M05 (knowledge); M06–M08 (tools and agents); M09–M11 (runtime and infrastructure); M12–M14 (production assurance); M15 (integration). Introduce basic security, evaluation and persistence before their dedicated modules. Teach minimal tool calling in M02 and revisit in M06. Teach basic state in M08 before advanced persistence in M09. Use explicit lesson-level prerequisites, not blanket module dependencies.

## M01 — Foundation Models & LLM Internals

### D1.01 — Model landscape and lifecycle

**Study material:** Distinguish base, instruction-tuned, reasoning, embedding and multimodal models; pretraining predicts tokens, post-training shapes behavior, inference uses learned weights. Compare hosted versus open-weight models and licenses.

**Interactive visual:** Interactive lifecycle pipeline with selectable model types.

**Lab / mastery evidence:** Choose models for extraction, coding and retrieval; justify using a small evaluation set.

### D1.02 — Tokenization

**Study material:** Subword tokenizers map text to IDs; BPE merges frequent pairs; Unicode, code and multilingual text tokenize differently. Context and billing count tokens, not words.

**Interactive visual:** Step through BPE merges and compare token counts.

**Lab / mastery evidence:** Compare actual tokenizer outputs for English, Gujarati and code; record tokenizer version.

### D1.04 — Transformer and attention

**Study material:** Q=XWq, K=XWk, V=XWv; attention=softmax(QK^T/sqrt(dk))V. Causal mask blocks future positions; residuals, normalization, MLP and positional encoding support stacked layers.

**Interactive visual:** Token attention heatmap, step matrix multiplication, toggle mask.

**Lab / mastery evidence:** Compute attention for three tokens with NumPy and verify row sums.

### D1.05 — Autoregressive inference

**Study material:** Prefill processes prompt; decode predicts one token at a time; logits become probabilities; EOS stops generation. Sampling temperature scales logits; top-p truncates cumulative mass; greedy is not guaranteed deterministic across infrastructure.

**Interactive visual:** Probability histogram with temperature/top-p controls and seeded sampling.

**Lab / mastery evidence:** Compare output distributions and structured extraction success over repeated trials.

### D1.09 — Reasoning and multimodality

**Study material:** Reasoning budgets trade latency/cost for task performance; private reasoning is not an API contract. Image/audio/document inputs have distinct tokenization and quality constraints.

**Interactive visual:** Compare observable traces and budgets; image patch toy view.

**Lab / mastery evidence:** Evaluate two model configurations on ten tasks, report cost and accuracy.

### D1.10 — Model adaptation and selection

**Study material:** Explain SFT, LoRA, distillation, quantization and RL conceptually; use retrieval for changing facts, fine-tuning for learned behavior when evidence supports it. Model cards and licenses matter.

**Interactive visual:** Decision tree and quality/latency/cost Pareto plot.

**Lab / mastery evidence:** Create model-selection scorecard; justify not fine-tuning a simple RAG app.

## M02 — Model APIs & Inference Engineering

### D1.06 — Context windows and inference efficiency

**Study material:** Input, output and provider-specific reasoning tokens compete for budget. KV cache stores past keys/values; approximate cache bytes=2*layers*sequence*KV_heads*head_dim*bytes_per_element per sequence. Prompt caching differs from semantic caching.

**Interactive visual:** Animate prefill/decode and memory growth; change sequence length and batch.

**Lab / mastery evidence:** Calculate cache footprint and measure time to first token versus generation rate.

### D1.07 — Model APIs and streaming

**Study material:** Message roles, model selection, stop reasons, errors, cancellation, SSE and streaming deltas. Do not treat partial JSON as validated output.

**Interactive visual:** Live mock event timeline with disconnect and reconnect.

**Lab / mastery evidence:** Implement provider adapter and incremental stream parser with cancellation tests.

### D1.08 — Structured output and tools

**Study material:** JSON Schema constrains shape, not truth; tool calls are proposals, host validates and executes. Distinguish tool result from assistant output; reject unknown tools and invalid arguments.

**Interactive visual:** Interactive request/response sequence and editable schema validator.

**Lab / mastery evidence:** Build typed calculator and read-only lookup tools with Pydantic validation.

### D5.02 — Provider abstraction

**Study material:** Normalize messages, tool calls, usage and errors without hiding provider-specific capabilities; feature negotiation and fallback policies.

**Interactive visual:** Provider adapter sequence with capability mismatches.

**Lab / mastery evidence:** Implement two adapters plus deterministic fake provider.

### D7.05 — Inference serving

**Study material:** Hosted versus self-hosted; batching, continuous batching, KV cache, quantization, vLLM, GPU memory and throughput tradeoffs.

**Interactive visual:** Batch scheduler and GPU memory toy simulator.

**Lab / mastery evidence:** Benchmark local small model or documented mock workload; label results.

### M02.X01 — Provider contracts and cancellation

**Study material:** Distinguish request IDs, conversation IDs and idempotency keys; handle partial streams, timeouts, cancellation and provider-specific capabilities.

**Interactive visual:** Replay interrupted streams and compare retry policies.

**Lab / mastery evidence:** Implement a provider adapter with contract tests and cancellation.

## M03 — Prompt & Context Engineering

### D2.01 — Context versus prompt engineering

**Study material:** Context is all information supplied at inference: instructions, user input, tools, retrieved evidence, history and state. Separate trusted instructions from untrusted data.

**Interactive visual:** Layered context inspector with token counts.

**Lab / mastery evidence:** Build a context assembly function with typed provenance.

### D2.02 — Instruction design

**Study material:** Specify objective, constraints, examples, output contract and failure behavior; precedence varies by provider. Delimiters aid parsing but are not security boundaries.

**Interactive visual:** Edit prompt and compare deterministic fixture outputs.

**Lab / mastery evidence:** Write extraction prompt and test ambiguous and adversarial inputs.

### D2.03 — Dynamic context and budgeting

**Study material:** Reserve output budget, allocate evidence by relevance and recency; account for tool schemas and message overhead. Avoid blindly truncating critical constraints.

**Interactive visual:** Drag context blocks into a finite token window.

**Lab / mastery evidence:** Implement budget allocator preserving required instructions and citations.

### D2.05 — Compaction and summarization

**Study material:** Summaries are lossy; retain decisions, unresolved tasks, references and exact identifiers; use structured summaries and verify critical facts.

**Interactive visual:** Before/after context compression with information-loss markers.

**Lab / mastery evidence:** Compact a long trace and test preservation of ten required facts.

### D2.07 — Progressive disclosure and skills

**Study material:** Expose concise tool metadata first; load detailed instructions and resources only when needed. Skill packages are versioned capabilities, not magical model abilities.

**Interactive visual:** Expandable tool catalog and context cost comparison.

**Lab / mastery evidence:** Build skill registry with lazy loading and version pinning.

### D2.08 — Context isolation and delegation

**Study material:** Subagents receive minimal task-specific context and return typed results; isolate sensitive data and avoid unbounded transcript sharing.

**Interactive visual:** Parent/child context graph with visibility toggles.

**Lab / mastery evidence:** Implement two isolated workers and test cross-scope leakage.

### D2.09 — Caching and context performance

**Study material:** Exact-prefix caching, response caching and semantic caching have different correctness risks; key by tenant, model, policy and relevant state; invalidate on change.

**Interactive visual:** Cache hit/miss timeline with TTL and cost.

**Lab / mastery evidence:** Benchmark repeated prompts and test tenant-safe cache keys.

### D2.10 — Context evaluation

**Study material:** Measure task success, evidence recall, token efficiency, stale memory and instruction adherence; run ablations on context components.

**Interactive visual:** Compare experiment runs and token/quality curves.

**Lab / mastery evidence:** Evaluate full context versus selective retrieval and compaction on fixed tasks.

## M04 — Embeddings, Search & Retrieval

### D1.03 — Embeddings and similarity

**Study material:** Vectors represent learned features; cosine = dot(a,b)/(norm(a)*norm(b)); dot product and Euclidean distance differ with normalization. Embedding models are not interchangeable.

**Interactive visual:** Rotatable 3D toy vectors with cosine slider and 2D projection.

**Lab / mastery evidence:** Implement cosine, handle zero vectors, rank five documents.

### D3.02 — Parsing and ingestion

**Study material:** Extract text, tables, headings, code and OCR only when needed; track document IDs, versions, permissions and offsets; incremental indexing and deletion.

**Interactive visual:** Document-to-record animation with provenance.

**Lab / mastery evidence:** Parse Markdown and PDF fixtures; test updates and deletion.

### D3.03 — Chunking

**Study material:** Fixed, recursive, semantic, parent-child and code-aware chunks trade recall against context precision; overlap duplicates tokens.

**Interactive visual:** Adjust chunk size/overlap and inspect boundaries.

**Lab / mastery evidence:** Compare retrieval recall for three chunk strategies.

### D3.04 — Sparse retrieval

**Study material:** Inverted indexes, TF-IDF and BM25; BM25 balances term frequency saturation, inverse document frequency and length normalization.

**Interactive visual:** Interactive posting lists and term score breakdown.

**Lab / mastery evidence:** Implement or use BM25 and test exact identifiers.

### D3.05 — Dense retrieval and ANN

**Study material:** Exact nearest neighbors versus approximate HNSW; graph navigation trades recall for latency; embeddings need consistent model/version.

**Interactive visual:** 3D toy HNSW layers and search path; compare exact neighbors.

**Lab / mastery evidence:** Index vectors with pgvector or Qdrant; measure recall and latency.

### D3.06 — Hybrid retrieval and reranking

**Study material:** Combine lexical and semantic results; RRF score=sum(1/(k+rank)); cross-encoder reranking scores query-document pairs.

**Interactive visual:** Rank fusion animation and adjustable weights.

**Lab / mastery evidence:** Compare sparse, dense and hybrid retrieval on labeled queries.

## M05 — RAG & Knowledge Engineering

### D3.01 — Retrieval architecture

**Study material:** Ingestion, indexing, query, retrieval, reranking, generation and citation verification; distinguish source truth from generated claims.

**Interactive visual:** End-to-end pipeline with inspectable intermediate records.

**Lab / mastery evidence:** Build a small citation-grounded FAQ over public docs.

### D3.07 — Query transformation

**Study material:** Rewrite, decompose, expand and route queries; HyDE uses hypothetical text for retrieval, not evidence; avoid changing intent.

**Interactive visual:** Query branching and evidence merge graph.

**Lab / mastery evidence:** Implement multi-query retrieval and evaluate against baseline.

### D3.08 — Grounded generation

**Study material:** Citations map claims to source spans; abstain when evidence insufficient; retrieved content can contain injection; enforce ACL before retrieval.

**Interactive visual:** Evidence-to-claim linking and unsupported claim highlights.

**Lab / mastery evidence:** Build cited answer generator with abstention and ACL tests.

### D3.09 — Advanced retrieval

**Study material:** GraphRAG, entity graphs, SQL retrieval, multimodal retrieval, agentic and corrective RAG; choose based on query needs rather than novelty.

**Interactive visual:** Interactive entity graph and SQL/vector routing simulator.

**Lab / mastery evidence:** Compare graph traversal versus vector search for relationship questions.

### D3.10 — RAG evaluation and operations

**Study material:** Recall@k, precision@k, MRR, nDCG, groundedness, freshness and latency; separate retrieval failures from generation failures.

**Interactive visual:** Ranking metrics calculator and failure dashboard.

**Lab / mastery evidence:** Build golden dataset and regression suite; report confidence limitations.

## M06 — Tool Calling & AI Protocols

### D5.03 — Tool registry and execution

**Study material:** Typed schemas, discovery, dispatch, timeouts, cancellation, concurrency, output size limits and error normalization.

**Interactive visual:** Tool call lifecycle with invalid argument and timeout controls.

**Lab / mastery evidence:** Build registry and test unknown tool, invalid schema and timeout.

### D6.01 — Protocol foundations

**Study material:** HTTP, JSON-RPC, REST, OpenAPI, JSON Schema, SSE, WebSocket and gRPC solve different transport and contract problems.

**Interactive visual:** Request/response versus stream sequence animation.

**Lab / mastery evidence:** Implement typed HTTP API and SSE client.

### D6.02 — MCP architecture

**Study material:** Host manages clients; servers expose capabilities such as tools, resources and prompts; initialization and capability negotiation are versioned.

**Interactive visual:** Host/client/server graph with handshake inspector.

**Lab / mastery evidence:** Build local read-only MCP server and client.

### D6.03 — MCP transports and lifecycle

**Study material:** Study stdio and Streamable HTTP, sessions, notifications, cancellation and errors against current spec; legacy transports clearly labeled.

**Interactive visual:** Transport switch and message timeline.

**Lab / mastery evidence:** Test reconnect, malformed requests and shutdown.

### D6.04 — MCP capabilities and discovery

**Study material:** List and call tools, read resources, get prompts; study optional sampling, elicitation, roots and task-related capabilities only if supported by pinned spec.

**Interactive visual:** Capability negotiation playground.

**Lab / mastery evidence:** Implement discovery and typed invocation with unsupported-feature handling.

### D6.05 — Authentication and authorization

**Study material:** OAuth authorization code with PKCE, OIDC identity, access versus ID tokens, scopes, audience, expiry, delegated consent; Entra integration example.

**Interactive visual:** OAuth sequence diagram with token inspector using synthetic tokens.

**Lab / mastery evidence:** Validate issuer/audience/expiry and reject wrong audience.

### D6.06 — MCP security

**Study material:** Follow current authorization spec; avoid token passthrough, confused deputy, SSRF and malicious tool descriptions; isolate servers and consent.

**Interactive visual:** Trust-boundary diagram with simulated malicious metadata.

**Lab / mastery evidence:** Test allowlists and token audience enforcement.

### D6.07 — A2A and agent interoperability

**Study material:** Agent discovery, task lifecycle, messages and artifacts; A2A complements tool protocols; verify version and supported transports.

**Interactive visual:** Two-agent task exchange with status transitions.

**Lab / mastery evidence:** Build mock interoperable task service using pinned spec.

### D6.08 — Integration engineering

**Study material:** Adapters for GitHub, issue trackers, databases and enterprise APIs; pagination, rate limits, webhooks, retries and least privilege.

**Interactive visual:** Webhook delivery and retry simulator.

**Lab / mastery evidence:** Implement read-only public issue integration with fixtures.

### D6.09 — Computer use and browser agents

**Study material:** DOM/accessibility trees versus screenshot actions; navigation state, permissions, confirmation and untrusted page content.

**Interactive visual:** Mock browser with inspectable DOM and action trace.

**Lab / mastery evidence:** Automate a synthetic local site with Playwright and approval gate.

### D6.10 — Protocol compatibility and contracts

**Study material:** Version negotiation, schema evolution, backward compatibility, contract tests and capability discovery; track emerging standards separately.

**Interactive visual:** Compatibility matrix and schema diff visualizer.

**Lab / mastery evidence:** Build integration contract suite with old/new fixtures.

## M07 — Agent Fundamentals & Design Patterns

### D4.01 — Agent versus workflow

**Study material:** Workflow follows explicit control flow; agent chooses actions dynamically within constraints. Autonomy is a spectrum; prefer simplest adequate design.

**Interactive visual:** Switch between fixed DAG and dynamic loop.

**Lab / mastery evidence:** Implement both for a support task and compare failure cases.

### D4.02 — Agent loop and ReAct

**Study material:** Observe, choose action, validate, execute, append result, repeat; termination, max steps, time and token budgets. Show action traces, not hidden reasoning.

**Interactive visual:** Step-through agent loop with tool failure and stop conditions.

**Lab / mastery evidence:** Build framework-free loop with fake model and tests.

### D4.03 — Workflow patterns

**Study material:** Prompt chaining, routing, parallelization, orchestrator-worker and evaluator-optimizer; branching and join semantics matter.

**Interactive visual:** Editable workflow graph with concurrent event timeline.

**Lab / mastery evidence:** Implement sequential, conditional and parallel nodes.

### D4.04 — Planning and search

**Study material:** Plan-execute, replanning, task decomposition, tree search and reflection; more steps may compound errors; plans are hypotheses.

**Interactive visual:** Expandable search tree with budget and pruning.

**Lab / mastery evidence:** Compare direct execution and plan-execute on fixed tasks.

## M08 — Workflow & Multi-Agent Orchestration

### D4.05 — State machines and graphs

**Study material:** Typed state, reducers, transitions, checkpoints, cycles and termination; concurrent writes need merge semantics.

**Interactive visual:** Graph editor with state snapshots and conflict injection.

**Lab / mastery evidence:** Implement a typed graph and then reproduce with LangGraph.

### D4.06 — Multi-agent coordination

**Study material:** Supervisor, handoff, peer collaboration, specialist workers; communication overhead and correlated failures; explicit ownership.

**Interactive visual:** Swimlane animation showing messages and shared artifacts.

**Lab / mastery evidence:** Build reviewer/implementer pair and compare single-agent baseline.

### D4.07 — Human-in-the-loop

**Study material:** Interrupt before risky actions; approvals bind to exact action and version; reject, edit, timeout, resume and audit.

**Interactive visual:** Approval inbox with pause/resume and stale approval scenario.

**Lab / mastery evidence:** Implement durable approval gate and reject changed payloads.

### D4.08 — Durable orchestration

**Study material:** Persist workflow state, retry transient failures, idempotency, compensation, cancellation; distinguish replay from re-executing side effects.

**Interactive visual:** Crash and restart timeline with duplicate delivery.

**Lab / mastery evidence:** Recover a workflow after injected crash without duplicate writes.

### D4.09 — Framework comparison

**Study material:** Compare LangGraph, OpenAI Agents SDK, Claude Agent SDK, PydanticAI, Google ADK and smolagents by state, tools, durability and deployment; verify current APIs.

**Interactive visual:** Capability matrix with trace comparison.

**Lab / mastery evidence:** Implement same task in two frameworks and raw Python.

## M09 — Agent Memory & State Management

### D2.04 — Conversation state

**Study material:** Separate UI transcript, provider messages, durable state and tool artifacts. Branches and edits need explicit lineage; store IDs and provenance.

**Interactive visual:** Branching conversation tree with replay.

**Lab / mastery evidence:** Persist messages in SQL and reconstruct a selected branch.

### D2.06 — Memory architecture

**Study material:** Working, episodic, semantic and procedural memory are useful design categories, not literal human cognition. Memory needs consent, scope, TTL, deletion and retrieval policies.

**Interactive visual:** Memory lifecycle graph with expiration and conflict resolution.

**Lab / mastery evidence:** Implement scoped memory CRUD with expiry and deletion tests.

### D7.03 — Durable workflows and storage

**Study material:** Temporal concepts, event history, deterministic replay, activities, retries, PostgreSQL transactions and outbox pattern.

**Interactive visual:** Replay timeline and transaction boundary diagram.

**Lab / mastery evidence:** Implement durable workflow with idempotent activity.

### M09.X01 — Memory consolidation and deletion

**Study material:** Distinguish episodic, semantic and procedural memory; track provenance, freshness, consent and deletion; treat retrieved memory as untrusted data.

**Interactive visual:** Inspect a memory timeline with conflicting facts and expiry.

**Lab / mastery evidence:** Implement versioned memory with deletion and retrieval tests.

### M09.X02 — State consistency and replay

**Study material:** Separate workflow state, model context and external side effects; use optimistic concurrency, event logs, snapshots and deduplication.

**Interactive visual:** Replay events with duplicate delivery and competing writers.

**Lab / mastery evidence:** Recover state after a crash without repeating a committed side effect.

## M10 — Harness & Runtime Engineering

### D5.01 — Harness anatomy

**Study material:** Model adapter, loop, context, tools, permissions, execution environment, state, events, artifacts and evaluation form a runtime; harness differs from model and workflow definition.

**Interactive visual:** Exploded 2D architecture with optional 3D layer view.

**Lab / mastery evidence:** Define interfaces and build a minimal runtime skeleton.

### D5.04 — Sandbox and workspace

**Study material:** Containers, microVMs and process isolation differ; enforce filesystem/network/resource limits, ephemeral credentials and cleanup. Containers alone are not a complete security boundary.

**Interactive visual:** Workspace isolation diagram and simulated denied access.

**Lab / mastery evidence:** Run benign commands in isolated local lab; test resource and path restrictions.

### D5.05 — Coding agent interfaces

**Study material:** Repository maps, symbol search, file reads, patch application, terminal, test runners and git diffs; prefer bounded tools and verify changes.

**Interactive visual:** Repository tree and patch/test loop animation.

**Lab / mastery evidence:** Build read/search/patch tools for a synthetic repository.

### D5.06 — Long-running agents

**Study material:** Checkpoint progress, structured handoff notes, task ledger, artifact references and fresh context sessions; verify actual environment state.

**Interactive visual:** Timeline across context resets and worker restarts.

**Lab / mastery evidence:** Resume a multi-stage coding task from persisted artifacts.

### D5.07 — Permissions and policy engine

**Study material:** Deny by default; scope tools and resources to identity, tenant and task; approvals and policy checks happen outside model.

**Interactive visual:** Policy decision tree and capability inspector.

**Lab / mastery evidence:** Implement policy checks for read/write/network actions.

### D5.08 — Artifacts and event streaming

**Study material:** Immutable artifact IDs, checksums, metadata, retention, event sequence numbers and resumable streams; avoid logging secrets.

**Interactive visual:** Event replay and artifact lineage graph.

**Lab / mastery evidence:** Implement artifact store and reconnectable SSE stream.

### D5.09 — Scheduling and lifecycle

**Study material:** Queued/running/waiting/succeeded/failed/cancelled states; leases, heartbeats, fencing and cleanup; budget enforcement.

**Interactive visual:** Worker scheduler simulator with crash and lease expiry.

**Lab / mastery evidence:** Implement worker lease and cancellation with fault injection.

### D5.10 — Harness source-code study

**Study material:** Trace Codex, OpenHands, OpenCode, Cline and Aider from entry to model, tool and state; compare actual pinned commits, not assumptions.

**Interactive visual:** Annotated source navigation and sequence diagrams.

**Lab / mastery evidence:** Write comparative architecture report and improve own harness.

### M10.X01 — Agent-computer interface design

**Study material:** Design tools with clear schemas, bounded outputs, actionable errors and stable file references; compare shell, patch and structured interfaces.

**Interactive visual:** Compare tool traces for different interface designs.

**Lab / mastery evidence:** Benchmark two editing interfaces on identical tasks.

## M11 — AI Infrastructure & Distributed Systems

### D7.01 — Async backend

**Study material:** Event loop, coroutines, bounded concurrency, backpressure, cancellation and blocking I/O; Python asyncio and FastAPI.

**Interactive visual:** Event loop timeline with blocking versus async tasks.

**Lab / mastery evidence:** Implement bounded concurrent requests and cancellation tests.

### D7.02 — Distributed execution

**Study material:** Control plane versus data plane, queues, workers, leases, heartbeats and at-least-once delivery; use idempotency keys.

**Interactive visual:** Worker/queue simulator with duplicate delivery.

**Lab / mastery evidence:** Build queue-backed worker and crash recovery test.

### D7.04 — Model gateways

**Study material:** Routing, provider capabilities, rate limits, circuit breakers, fallbacks and tenant quotas; fallback may change behavior.

**Interactive visual:** Traffic routing simulator with provider outage.

**Lab / mastery evidence:** Build gateway with fake providers and policy-aware fallback.

### D7.06 — Deployment and isolation

**Study material:** Docker, Kubernetes jobs/deployments, autoscaling, resource requests, network policy and secrets; start local before cloud.

**Interactive visual:** Cluster topology and autoscaling animation.

**Lab / mastery evidence:** Deploy mock runtime locally with health checks and limits.

### D7.07 — Multi-tenancy and data architecture

**Study material:** Tenant-scoped state, ACLs, row-level security, encryption, object storage, retention and deletion; control noisy neighbors.

**Interactive visual:** Tenant isolation graph and quota simulator.

**Lab / mastery evidence:** Test cross-tenant access denial and deletion cascade.

## M12 — AI Evaluation & Benchmarking

### D8.01 — Evaluation foundations

**Study material:** Task, trial, trace, outcome, grader and dataset; evaluate model plus harness; use deterministic checks before subjective judges.

**Interactive visual:** Evaluation pipeline with multiple trials.

**Lab / mastery evidence:** Create ten tasks and deterministic graders.

### D8.02 — Metrics and statistics

**Study material:** Success rate, precision/recall, confidence intervals, variance, pass@k versus pass^k; independent trials assumption matters. pass@k estimates at least one success; pass^k all k successes.

**Interactive visual:** Monte Carlo trial simulator and confidence interval plot.

**Lab / mastery evidence:** Compare two configs on paired tasks and report uncertainty.

### D8.03 — LLM-as-judge

**Study material:** Rubrics, pairwise grading, position/verbosity bias, calibration against humans and judge leakage; judges are not ground truth.

**Interactive visual:** Blind pairwise comparison with swapped order.

**Lab / mastery evidence:** Calibrate judge against human-labeled fixtures.

### D8.04 — Agent trajectory and outcome evaluation

**Study material:** Tool correctness, side effects, final environment state, task success, intervention and recovery; multiple valid paths possible.

**Interactive visual:** Trace explorer and outcome checker.

**Lab / mastery evidence:** Grade a coding agent using tests and final diff rather than claims.

### D8.05 — Benchmarks and regression

**Study material:** SWE-bench, GAIA and task-specific suites; contamination, environment reproducibility and cost; holdout sets and versioned fixtures.

**Interactive visual:** Benchmark comparison dashboard with sample size.

**Lab / mastery evidence:** Build small public-repo benchmark and regression gate.

### D8.10 — Production evaluation loop

**Study material:** Offline evals, online feedback, shadow/canary, drift, rollback and continuous improvement; monitor cost and latency alongside quality.

**Interactive visual:** Dashboard with synthetic time series and regression alert.

**Lab / mastery evidence:** Run full capstone evaluation, compare baseline and publish limitations.

### M12.X01 — Experiment design and release gates

**Study material:** Use paired comparisons, confidence intervals, stratified datasets, leakage checks and cost-quality tradeoffs; distinguish offline and online evidence.

**Interactive visual:** Adjust sample size and inspect uncertainty in win rates.

**Lab / mastery evidence:** Build a regression gate using paired task results.

## M13 — Observability, Reliability & Optimization

### D8.06 — Observability

**Study material:** OpenTelemetry traces/spans, metrics, logs, correlation IDs, sampling and redaction; GenAI semantic conventions may evolve.

**Interactive visual:** Waterfall trace with model/tool spans and errors.

**Lab / mastery evidence:** Instrument runtime and export to local collector or Langfuse/Phoenix.

### D7.08 — Cost and latency engineering

**Study material:** Cost=sum(input tokens*input rate + output tokens*output rate + tool/compute fees), with rates normalized per token; TTFT, inter-token latency, p50/p95/p99, cost per successful task.

**Interactive visual:** Editable cost calculator and latency distribution.

**Lab / mastery evidence:** Measure workload and compare caching, batching and model routing.

### D7.09 — Reliability and operations

**Study material:** SLOs, error budgets, retries with jitter, circuit breakers, bulkheads, load shedding, incident response and disaster recovery.

**Interactive visual:** Failure injection dashboard with queue depth and SLO.

**Lab / mastery evidence:** Run load and chaos tests; write incident runbook.

### D7.10 — CI/CD and release management

**Study material:** Pin model/config/prompt versions, test fixtures, eval gates, canary, rollback and reproducibility; infrastructure as code.

**Interactive visual:** Deployment pipeline with regression gate and rollback.

**Lab / mastery evidence:** Build CI pipeline that blocks failing tests and eval regressions.

## M14 — AI Security, Safety & Governance

### D8.07 — Prompt injection and trust boundaries

**Study material:** Direct/indirect injection, malicious retrieved content and tool outputs; instructions are not authorization. Separate data and control, constrain capabilities and verify outputs.

**Interactive visual:** Synthetic injection scenario with blocked action.

**Lab / mastery evidence:** Test benign adversarial fixtures and policy enforcement.

### D8.08 — Agent security and privacy

**Study material:** Least privilege, sandboxing, secrets, egress, SSRF prevention, dependency integrity, tenant isolation, PII redaction and retention.

**Interactive visual:** Threat model data-flow diagram with trust boundaries.

**Lab / mastery evidence:** Write threat model and test access controls using synthetic data.

### D8.09 — Human oversight and governance

**Study material:** Risk tiers, approval policies, audit trails, incident response, model/version inventory and responsible disclosure; NIST AI RMF and OWASP guidance.

**Interactive visual:** Risk matrix and audit event timeline.

**Lab / mastery evidence:** Create release checklist and simulated incident response.

### M14.X01 — Threat modeling and adversarial testing

**Study material:** Map trust boundaries, assets, attacker capabilities and mitigations; test indirect prompt injection, confused deputy behavior and cross-tenant access using synthetic data.

**Interactive visual:** Trace untrusted content through a permission graph.

**Lab / mastery evidence:** Write adversarial tests that verify denial and audit logging.

## M15 — Production AI Architecture & Capstone

### D4.10 — Agent design review

**Study material:** Choose autonomy, boundaries, evaluation and failure policies; avoid unnecessary multi-agent complexity.

**Interactive visual:** Architecture decision simulator with cost and reliability.

**Lab / mastery evidence:** Write ADR and benchmark workflow against simpler baseline.

### M15.X01 — Architecture tradeoffs and ADRs

**Study material:** Compare hosted versus self-managed execution, synchronous versus durable workflows, and deterministic versus agentic control; document decisions and rejected alternatives.

**Interactive visual:** Switch architecture options and inspect failure domains.

**Lab / mastery evidence:** Write ADRs and a capacity model for the capstone.

### M15.X02 — End-to-end production readiness

**Study material:** Integrate deployment, threat model, eval gates, SLOs, recovery drills and operational runbooks; demonstrate a full workflow with human approval.

**Interactive visual:** Replay a complete execution with injected failures.

**Lab / mastery evidence:** Deliver the capstone with reproducible tests and a public demo using synthetic data.

## 2. Reference library and source policy

Use primary sources first. The following is a curated starting library, not an exhaustive or fully link-verified December 2026 survey. Hugging Face Agents Course and the two 2026 Anthropic articles marked checked were located in a live search on 2026-12-19; all other URLs are seed references requiring verification before publication. Codex must check official documentation, release notes and standards for each lesson, record the exact version/date, and flag unavailable sources rather than inventing citations. Do not copy entire courses or books. Write original explanations and link to source sections. Distinguish stable fundamentals from evolving APIs and experimental techniques.

### Books and structured courses

- D1–D8: Chip Huyen, *AI Engineering: Building Applications with Foundation Models* — https://huyenchip.com/ai-engineering-book/ — primary textbook.
- D1–D3: Jay Alammar and Maarten Grootendorst, *Hands-On Large Language Models* — https://github.com/HandsOnLLM/Hands-On-Large-Language-Models
- D7: Martin Kleppmann, *Designing Data-Intensive Applications* — https://dataintensive.net/
- D7–D8: Chip Huyen, *Designing Machine Learning Systems* — https://huyenchip.com/machine-learning-systems-design/toc.html
- D1: Hugging Face LLM Course — https://huggingface.co/learn/llm-course/
- D4: Hugging Face Agents Course — https://huggingface.co/learn/agents-course/unit0/introduction (checked); source https://github.com/huggingface/agents-course
- D3, D7, D8: DataTalksClub LLM Zoomcamp — https://github.com/DataTalksClub/llm-zoomcamp
- D4–D5: LangChain Academy — https://academy.langchain.com/
- D1–D8: Full Stack Deep Learning LLM Bootcamp — https://fullstackdeeplearning.com/llm-bootcamp/ (historical implementation examples; update APIs).
- D6: Hugging Face MCP Course — https://huggingface.co/learn/mcp-course/
- D4: Microsoft AI Agents for Beginners — https://github.com/microsoft/ai-agents-for-beginners
- D1 optional: Hugging Face Training Agents Course — https://huggingface.co/learn/training-agents-course/unit0/introduction (located in live search; some units were not yet published; training is optional).

### Engineering articles

- D4: Anthropic, Building Effective Agents — https://www.anthropic.com/research/building-effective-agents
- D2: Anthropic, Effective Context Engineering for AI Agents — https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
- D5: Anthropic, Effective Harnesses for Long-Running Agents — https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
- D5: Anthropic, Harness Design for Long-Running Application Development, March 24, 2026 — https://www.anthropic.com/research/harness-design-long-running-apps (checked). Study decomposition, verification and harness design across long tasks.
- D8: Anthropic, Demystifying Evals for AI Agents, January 9, 2026 — https://www.anthropic.com/research/demystifying-evals-for-ai-agents (checked). Study trials, graders, traces and actual environment outcomes.
- D5: OpenAI, Harness Engineering — https://openai.com/index/harness-engineering/
- D4: OpenAI, A Practical Guide to Building Agents — https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/

### Research papers (read architecture, experiments, limitations; reproduce small examples)

| Domain | Paper | URL |
|---|---|---|
| D1 | Attention Is All You Need | https://arxiv.org/abs/1706.03762 |
| D1 | LoRA | https://arxiv.org/abs/2106.09685 |
| D1/D7 | PagedAttention / vLLM | https://arxiv.org/abs/2309.06180 |
| D2 | Lost in the Middle | https://arxiv.org/abs/2307.03172 |
| D2 | MemGPT | https://arxiv.org/abs/2310.08560 |
| D3 | Retrieval-Augmented Generation | https://arxiv.org/abs/2005.11401 |
| D3 | HNSW | https://arxiv.org/abs/1603.09320 |
| D3 | ColBERT | https://arxiv.org/abs/2004.12832 |
| D3 | GraphRAG | https://arxiv.org/abs/2404.16130 |
| D4 | ReAct | https://arxiv.org/abs/2210.03629 |
| D4 | Tree of Thoughts | https://arxiv.org/abs/2305.10601 |
| D4 | Reflexion | https://arxiv.org/abs/2303.11366 |
| D4 | Toolformer | https://arxiv.org/abs/2302.04761 |
| D5 | SWE-agent | https://arxiv.org/abs/2405.15793 |
| D8 | SWE-bench | https://arxiv.org/abs/2310.06770 |
| D8 | GAIA | https://arxiv.org/abs/2311.12983 |
| D8 | Judging LLM-as-a-Judge | https://arxiv.org/abs/2306.05685 |

### Official documentation and source repositories

| Domain | Resource | URL | Study focus |
|---|---|---|---|
| D1 | OpenAI API | https://platform.openai.com/docs/ | Responses, tools, streaming, structured outputs |
| D1 | Anthropic docs | https://docs.anthropic.com/ | Messages, tools, caching |
| D1 | Gemini API | https://ai.google.dev/gemini-api/docs | Multimodal APIs, tools |
| D1 | Hugging Face Transformers | https://huggingface.co/docs/transformers/ | Tokenizers, inference |
| D3 | pgvector | https://github.com/pgvector/pgvector | Vector indexing in SQL |
| D3 | Qdrant | https://qdrant.tech/documentation/ | ANN and filtering |
| D3 | Elasticsearch | https://www.elastic.co/docs | Lexical and hybrid search |
| D3 | LlamaIndex | https://docs.llamaindex.ai/ | Ingestion and retrieval |
| D4 | LangGraph | https://github.com/langchain-ai/langgraph | Graph state and persistence |
| D4 | OpenAI Agents SDK | https://github.com/openai/openai-agents-python | Agent loop, handoffs, guardrails |
| D4 | Claude Agent SDK | https://github.com/anthropics/claude-agent-sdk-python | Coding agent capabilities |
| D4 | PydanticAI | https://ai.pydantic.dev/ | Typed agents |
| D4 | Google ADK | https://google.github.io/adk-docs/ | Agent orchestration |
| D4 | smolagents | https://github.com/huggingface/smolagents | Minimal agent implementations |
| D5 | Codex | https://github.com/openai/codex | Runtime, sandbox and tool execution |
| D5 | OpenHands | https://github.com/All-Hands-AI/OpenHands | Agent workspaces |
| D5 | OpenCode | https://github.com/anomalyco/opencode | Provider abstraction |
| D5 | Cline | https://github.com/cline/cline | IDE tools and approvals |
| D5 | Aider | https://github.com/Aider-AI/aider | Repository maps and editing |
| D6 | MCP specification | https://modelcontextprotocol.io/ | Pin protocol revision |
| D6 | MCP Python SDK | https://github.com/modelcontextprotocol/python-sdk | Client/server implementation |
| D6 | A2A | https://a2a-protocol.org/ | Agent interoperability |
| D6 | OAuth security BCP | https://www.rfc-editor.org/rfc/rfc9700 | Secure delegated authorization |
| D6 | OpenID Connect | https://openid.net/specs/openid-connect-core-1_0.html | Identity |
| D6 | JSON Schema | https://json-schema.org/ | Contracts |
| D6 | OpenAPI | https://spec.openapis.org/ | API descriptions |
| D6 | Microsoft Entra | https://learn.microsoft.com/en-us/entra/identity-platform/ | Enterprise identity |
| D7 | Python asyncio | https://docs.python.org/3/library/asyncio.html | Concurrency |
| D7 | FastAPI | https://fastapi.tiangolo.com/ | API backend |
| D7 | Temporal | https://docs.temporal.io/ | Durable execution |
| D7 | PostgreSQL | https://www.postgresql.org/docs/ | State and transactions |
| D7 | Redis | https://redis.io/docs/ | Caching and streams |
| D7 | Kafka | https://kafka.apache.org/documentation/ | Event streams |
| D7 | Kubernetes | https://kubernetes.io/docs/ | Worker deployment |
| D7 | LiteLLM | https://github.com/BerriAI/litellm | Gateway |
| D7 | vLLM | https://docs.vllm.ai/ | Inference serving |
| D8 | OpenTelemetry | https://opentelemetry.io/docs/ | Tracing |
| D8 | GenAI semantic conventions | https://opentelemetry.io/docs/specs/semconv/gen-ai/ | Versioned telemetry |
| D8 | Langfuse | https://langfuse.com/docs | Observability and evals |
| D8 | Phoenix | https://github.com/Arize-ai/phoenix | Trace analysis |
| D8 | Promptfoo | https://www.promptfoo.dev/docs/ | Regression and security testing |
| D8 | Ragas | https://docs.ragas.io/ | Retrieval evaluation |
| D8 | OWASP GenAI Security | https://genai.owasp.org/ | Threat models and mitigations |
| D8 | NIST AI RMF | https://www.nist.gov/itl/ai-risk-management-framework | Governance |

## 3. Cumulative capstone: Agent Runtime Engine

Build a public, model-agnostic agent platform from scratch, then compare it with frameworks. Do not clone proprietary employer systems. Use synthetic tasks and public repos. Suggested stack: Python/FastAPI, Pydantic, PostgreSQL, Redis or a durable queue, Docker, Next.js dashboard; add Temporal only after understanding manual checkpointing. Use fake providers for CI.

Architecture: browser → API/auth → workflow control plane → queue → isolated workers → agent loop → policy-checked tool gateway/model gateway. Workers write state to PostgreSQL, artifacts to object storage, and append events to a durable stream. The UI subscribes to SSE and can approve, reject or cancel actions. Evals run against isolated task fixtures.

| Milestone | Deliverable | Acceptance criteria |
|---|---|---|
| M1 | Typed model adapter and agent loop | Fake model invokes calculator; invalid args rejected; max steps terminate loop |
| M2 | Context and repository retrieval | Relevant snippets with file/line provenance; ACL filtering; measured recall |
| M3 | Workflow graph and approvals | Sequential, parallel, conditional nodes; stale approvals rejected |
| M4 | Harness and workspace | Tool registry, MCP client, sandbox, artifact store; no unrestricted host access |
| M5 | Durable distributed execution | Worker crash recovery, duplicate delivery tests, cancellation, SSE replay |
| M6 | Production readiness | Tracing, eval suite, threat model, load test, cost report, ADRs, deployment guide |

Suggested state model: run(id, tenant_id, workflow_version, status, budget, created_at); step(id, run_id, attempt, status, lease_until, fencing_token); event(run_id, seq, type, payload, timestamp); artifact(id, run_id, checksum, storage_key); approval(id, action_hash, actor, decision, expiry); tool_execution(idempotency_key, status, result_ref). Use transactions and unique constraints; do not promise exactly-once external effects. For ambiguous outcomes reconcile with the external service before retrying.

Reference agent-loop pseudocode (provider-neutral; not executable as written):

```python
for step in range(max_steps):
    enforce_budget_and_cancellation(run)
    reply = await model.generate(build_context(run))
    if not reply.tool_calls:
        return validate_final_output(reply)
    for call in reply.tool_calls:
        args = registry.validate(call.name, call.arguments)
        policy.authorize(run.identity, call.name, args)
        await approval_gate_if_required(run, call, args)
        result = await executor.execute_idempotently(call, args)
        await store.append_tool_result(run.id, call.id, result)
raise StepLimitExceeded()
```

Expand into tested code with explicit timeout, retry classification, error handling, persisted state and usage accounting. Do not blindly retry side-effecting tools. Approval and policy are enforced by the host, not by the model.

## 4. Shared interactive playgrounds

Build reusable components rather than 80 unrelated animation implementations. Each lesson configures one or more components with its own fixture and teaching narrative.

- Tokenizer explorer: actual tokenizer where available; otherwise clearly labeled toy BPE. Show IDs, merges and counts.
- Attention lab: editable small matrices, softmax, masking, heatmap; show intermediate numbers.
- Vector lab: 2D/3D vectors, cosine, Euclidean distance, normalization and toy ANN graph; keyboard-accessible table fallback.
- Context inspector: drag/reorder blocks, budget allocation, compaction, provenance and cache hit simulation.
- Retrieval lab: editable corpus, chunking, lexical/dense/hybrid ranking, reranking and metrics; deterministic fixtures.
- Workflow simulator: graph nodes, event queue, concurrent workers, retries, approvals, cancellation and crash recovery; state machine drives rendering.
- Protocol inspector: message sequences, JSON payloads, capability negotiation and synthetic OAuth claims.
- Infrastructure simulator: queues, service time, concurrency, batching, rate limits, worker failure and latency; show assumptions and units.
- Evaluation studio: dataset, trials, graders, confusion matrix, confidence intervals and trace/outcome comparison.
- Security lab: synthetic trust boundaries, denied tool calls, permission changes and audit logs; never use live credentials.

## 5. Example fully specified lesson interaction (D4.08)

Scenario: a worker processes a task that creates a synthetic ticket. Event sequence: queued → leased → tool intent recorded → external ticket created → worker crashes before result persisted → lease expires → new worker reconciles by idempotency key → result persisted → completed. Let learner toggle idempotency and reconciliation, inject crash at each boundary and inspect database/event log. With neither protection duplicate tickets may occur; with provider-supported idempotency and reconciliation the fixture should contain one ticket. Explain that retries do not provide universal exactly-once semantics. Quiz: Why is a transaction around the local DB insufficient for a remote side effect? Answer: the remote operation is outside that transaction; use an external idempotency contract or reconciliation. Lab: implement fake ticket service with unique request key and test crashes at each boundary. Pass when all cases finish with one ticket or an explicit unresolved state, never silent duplication.

## 6. Content maintenance and completion checklist

Maintain a source registry and changelog. On each content refresh, check official changelogs for model APIs, MCP/A2A versions, SDKs, evaluation methods, inference serving and security guidance. Include emerging concepts (agent skills, progressive disclosure, computer use, long-running agents, context compaction, durable execution, agent interoperability, multimodal agents, test-time compute, agent evaluation and optional post-training) only with evidence and version labels. Do not claim a concept is latest merely because it is fashionable. Keep deprecated examples in clearly labeled historical notes. Never auto-change lesson IDs or reset progress during updates.

Before delivery, verify all 88 core lesson routes, all lesson template fields, every visualization's controls, all quizzes and lab acceptance criteria, references, progress export/import and accessibility. Report counts of completed versus incomplete lessons. A website that only renders this Markdown or links to external material does not meet the objective.

Suggested next instruction to Codex: “Read this entire specification. Create a coverage manifest and implementation plan, then build the website in vertical slices. Expand every lesson into self-contained study material, verify primary sources and current APIs, implement and test interactive visualizations, and persist progress. Continue until the acceptance checklist is satisfied; report remaining gaps explicitly.”

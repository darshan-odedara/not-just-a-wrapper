# The 88 core lesson briefs

[Delivery plan](README.md) · [Primer units](primer.md) · [Exact baseline by permanent ID](baseline.json)

Each brief is an authoring task. The opening example supplies intuition. The mechanism and independent test describe the minimum technical destination. Retain every additional requirement in the baseline and source lesson. The new test extends the existing lab. A passing toy example alone cannot replace a required integration or benchmark.

Use the linked title to open the MDX source. The code in parentheses is the storage key. “Builds on” lists the current direct core dependencies for review. “Primer” points to proposed optional explanations. Check the dependency chain for concepts needed earlier than their formal lesson. Teach a small example inline at first use. Keep the full version later.

## Module index

- [M01 · Foundation Models & LLM Internals](#m01)
- [M02 · Model APIs & Inference Engineering](#m02)
- [M03 · Prompt & Context Engineering](#m03)
- [M04 · Embeddings, Search & Retrieval](#m04)
- [M05 · RAG & Knowledge Engineering](#m05)
- [M06 · Tool Calling & AI Protocols](#m06)
- [M07 · Agent Fundamentals & Design Patterns](#m07)
- [M08 · Workflow & Multi-Agent Orchestration](#m08)
- [M09 · Agent Memory & State Management](#m09)
- [M10 · Harness & Runtime Engineering](#m10)
- [M11 · AI Infrastructure & Distributed Systems](#m11)
- [M12 · AI Evaluation & Benchmarking](#m12)
- [M13 · Observability, Reliability & Optimization](#m13)
- [M14 · AI Security, Safety & Governance](#m14)
- [M15 · Production AI Architecture & Capstone](#m15)

## M01

**Foundation Models & LLM Internals**

Trace a request from text through generation and defend a model choice.

### M01.01 · [Model landscape and lifecycle](../../src/content/curriculum/01-foundation-models/model-landscape-and-lifecycle.mdx) (`D1.01`)

Builds on none · Primer P01, P03, P06, P08, P12 · Current interactive components `lifecycle`

- **Start here.** Ask how a parcel app can finish a sentence yet have no idea where the parcel is. Let the learner invent a rule, then fit one adjustable number from examples. Define a token as a piece of text here.
- **Build to the mechanism.** Separate training, post-training, inference and application state. Work through ¼ to ½ target probability and derive the two loss values before naming gradient descent.
- **Check transfer.** Choose model families for extraction, coding and retrieval on five or more fixtures each. Change a licensing or latency constraint and defend a revised choice.

### M01.02 · [Tokenization](../../src/content/curriculum/01-foundation-models/tokenization.mdx) (`D1.02`)

Builds on M01.01 · Primer P04, P05, P09, P13 · Current interactive components `tokenizer`

- **Start here.** Cut “the theater” into letters, then reusable pieces. Assign arbitrary labels and decode by hand. Show a row lookup in a small table before saying embedding.
- **Build to the mechanism.** Train a tiny byte-pair vocabulary, freeze merge order and apply it to unseen text. Separate normalization, pieces, IDs, vectors and bytes.
- **Check transfer.** Predict counts for English, Gujarati and code. Compare with one pinned real tokenizer, record round trips and explain an unexpected count.

### M01.03 · [Transformer and attention](../../src/content/curriculum/01-foundation-models/transformer-and-attention.mdx) (`D1.04`)

Builds on M01.02 · Primer P08, P09, P10, P11 · Current interactive components `attention`

- **Start here.** Ask what “it” refers to. Start with three values and a weighted average. Give each position a question, a matching description and information to contribute.
- **Build to the mechanism.** Derive projections, transpose, dot products, square-root scaling, causal mask, softmax and weighted values. Rejoin heads, residuals, normalization, position and feed-forward layers.
- **Check transfer.** Reproduce three rows in NumPy. Require row sums within 1e-6, zero future weight and a value-only change that leaves weights unchanged.

### M01.04 · [Autoregressive inference](../../src/content/curriculum/01-foundation-models/autoregressive-inference.mdx) (`D1.05`)

Builds on M01.03 · Primer P06, P08 · Current interactive components `sampling`

- **Start here.** Complete a short phrase using three candidate cards. Draw one, append it, and repeat. Make a stop card explicit.
- **Build to the mechanism.** Separate prefill from decode. Show logits, temperature, normalization, cumulative top-p, renormalization and greedy selection. Explain limits of reproducibility.
- **Check transfer.** Change one control at a time. Across repeated runs compare token frequencies and extraction validity, then explain why one good reply proves little.

### M01.05 · [Reasoning and multimodality](../../src/content/curriculum/01-foundation-models/reasoning-and-multimodality.mdx) (`D1.09`)

Builds on M01.04 · Primer P02, P13, P22 · Current interactive components `reasoning`

- **Start here.** Use a clear receipt, a blurred photo and a spoken total. Ask what information the model actually received before increasing its thinking budget.
- **Build to the mechanism.** Track media preparation, quality loss, input units, observable outputs and provider-specific reasoning budgets. Separate evidence from hidden computation.
- **Check transfer.** Run two configurations on ten paired tasks. Break out cost, latency and correctness by input quality and explain which errors extra budget failed to repair.

### M01.06 · [Model adaptation and selection](../../src/content/curriculum/01-foundation-models/model-adaptation-and-selection.mdx) (`D1.10`)

Builds on M01.01, M01.04 · Primer P12, P19, P22 · Current interactive components `selection`

- **Start here.** Separate a changing return policy from a recurring response format. Try giving the latest rule at request time before changing the model.
- **Build to the mechanism.** Contrast retrieval, supervised examples, low-rank updates, distillation, quantization and reinforcement. Explain licenses and a cost versus quality frontier.
- **Check transfer.** Produce a scorecard, select a deployable option, and identify what new evidence would make retraining worth its cost.

## M02

**Model APIs & Inference Engineering**

Ship a bounded adapter with a stream parser and contract tests.

### M02.01 · [Context windows and inference efficiency](../../src/content/curriculum/02-inference/context-windows-and-inference-efficiency.mdx) (`D1.06`)

Builds on M01.03, M01.04 · Primer P02, P11, P20 · Current interactive components `kv`

- **Start here.** Pack a suitcase with instructions, history and room for a reply. Then draw two saved rows per layer for one earlier position.
- **Build to the mechanism.** Derive the key/value memory estimate factor by factor, including shared heads and byte units. Separate context capacity, cache memory, prompt reuse and semantic reuse.
- **Check transfer.** Double sequence length, then double concurrent sequences. Predict memory, compare first-token delay with generation rate and identify excluded overhead.

### M02.02 · [Model APIs and streaming](../../src/content/curriculum/02-inference/model-apis-and-streaming.mdx) (`D1.07`)

Builds on M01.04 · Primer P13, P14, P15, P17 · Current interactive components `stream`

- **Start here.** Hand a sentence across a desk in torn strips. Split a character, combine two events and delay the last fragment.
- **Build to the mechanism.** Trace request roles, network chunks, incremental text decoding, event framing, deltas, stop reasons and abort propagation.
- **Check transfer.** Implement the adapter and replay the same response with different boundaries. A broken or cancelled stream must never become a validated final reply.

### M02.03 · [Structured output and tools](../../src/content/curriculum/02-inference/structured-output-and-tools.mdx) (`D1.08`)

Builds on M02.02 · Primer P04, P05, P14, P19 · Current interactive components `schema`

- **Start here.** Fill out an order form with a valid field and a false value. Separate a proposed action from the host deciding to carry it out.
- **Build to the mechanism.** Build typed calculator and read-only lookup contracts. Separate structural validation, business rules, authorization, dispatch and result correlation.
- **Check transfer.** Use the existing Pydantic task. Reject an unknown tool, malformed inputs and a well-formed forbidden request before any action occurs.

### M02.04 · [Provider abstraction](../../src/content/curriculum/02-inference/provider-abstraction.mdx) (`D5.02`)

Builds on M02.02, M02.03 · Primer P04, P14, P15 · Current interactive components `case`

- **Start here.** Translate two vendors’ delivery receipts into one order record. Ask what to do when one receipt has no tracking number.
- **Build to the mechanism.** Map roles, tool calls, usage, errors and terminal states. Distinguish unknown, unavailable and zero. Teach capability negotiation before fallback.
- **Check transfer.** Run the same contract on two adapters and a deterministic fake. Remove a required capability and show a justified refusal or safe alternative.

### M02.05 · [Inference serving](../../src/content/curriculum/02-inference/inference-serving.mdx) (`D7.05`)

Builds on M02.01 · Primer P02, P17, P20, P22 · Current interactive components `batch`

- **Start here.** Draw short and long orders arriving at a shared kitchen. Compare waiting for a whole batch with filling a newly free place.
- **Build to the mechanism.** Map the timeline to continuous batching, GPU memory, cache allocation, quantization and a pinned serving implementation. Contrast managed and self-hosted constraints.
- **Check transfer.** Benchmark a labeled mock or local model. Identify a configuration with higher throughput but worse waiting time and justify the trade.

### M02.06 · [Provider contracts and cancellation](../../src/content/curriculum/02-inference/provider-contracts-and-cancellation.mdx) (`M02.X01`)

Builds on M02.04 · Primer P14, P15, P17, P18 · Current interactive components `case`, `stream`

- **Start here.** A customer cancels after seeing half a reply. Mark what the client, server and provider each know.
- **Build to the mechanism.** Distinguish conversation, request and operation IDs. Walk timeout, partial output, cancellation, cleanup and retry decisions through the adapter contract.
- **Check transfer.** Inject failures before sending, after a fragment and after acceptance. Test resource cleanup and prevent blind retries of ambiguous effects.

## M03

**Prompt & Context Engineering**

Assemble a scoped evidence packet and measure the cost of compression.

### M03.01 · [Context versus prompt engineering](../../src/content/curriculum/03-context-engineering/context-versus-prompt-engineering.mdx) (`D2.01`)

Builds on M02.01, M02.03 · Primer P01, P04, P19 · Current interactive components `context`

- **Start here.** Give two assistants the same question but different folders. Lay out the instruction, policy, manual, conversation and tool list separately.
- **Build to the mechanism.** Build a typed context with source, owner, trust and model-visible serialization for each block. Explain why application state may remain outside the request.
- **Check transfer.** Remove the permission for one document and rebuild the packet. Verify required policy remains and no restricted evidence reaches the model.

### M03.02 · [Instruction design](../../src/content/curriculum/03-context-engineering/instruction-design.mdx) (`D2.02`)

Builds on M03.01 · Primer P04, P14, P19 · Current interactive components `case`

- **Start here.** Try extracting a date from “next Friday” without a reference date. Invite the learner to write the missing rule.
- **Build to the mechanism.** Separate objective, examples, constraints, output contract and failure behavior. Demonstrate provider-specific precedence and limits of delimiters.
- **Check transfer.** Run clear, ambiguous and misleading records against two instruction versions. Grade the expected abstention as well as correct extraction.

### M03.03 · [Dynamic context and budgeting](../../src/content/curriculum/03-context-engineering/dynamic-context-and-budgeting.mdx) (`D2.03`)

Builds on M03.01, M02.01 · Primer P02, P04, P19 · Current interactive components `context`

- **Start here.** Divide 100 slots between rules, tool descriptions, evidence and a response. First place items that cannot be removed.
- **Build to the mechanism.** Account for message overhead, reserved generation, ranking, recency, source IDs and deterministic ties. Explain what happens when mandatory items alone overflow.
- **Check transfer.** Add a long tool schema and a recent low-value document. Show an allocation trace preserving mandatory instructions and citation links or an explicit failure.

### M03.04 · [Compaction and summarization](../../src/content/curriculum/03-context-engineering/compaction-and-summarization.mdx) (`D2.05`)

Builds on M03.03 · Primer P04, P16 · Current interactive components `compact`

- **Start here.** Pass a support case to the next shift using a three-line note. Ask which exact ticket ID, decision and open question must survive.
- **Build to the mechanism.** Compare truncation and structured summarization. Distinguish stored evidence from a compressed interpretation and track references through repeated compression.
- **Check transfer.** Test the ten required facts after two rounds. Inspect a changed number and recover it from the original evidence.

### M03.05 · [Progressive disclosure and skills](../../src/content/curriculum/03-context-engineering/progressive-disclosure-and-skills.mdx) (`D2.07`)

Builds on M03.03, M02.03 · Primer P04, P14, P19 · Current interactive components `skills`

- **Start here.** Choose a cookbook from its index before opening a recipe. Ask which details can wait and who may open the recipe.
- **Build to the mechanism.** Separate discovery metadata, versioned instructions, resources, permission checks and bounded loading. Quantify the extra call and token cost.
- **Check transfer.** Implement a lazy registry. Request a missing or changed version and verify no silent substitution or unauthorized read.

### M03.06 · [Context isolation and delegation](../../src/content/curriculum/03-context-engineering/context-isolation-and-delegation.mdx) (`D2.08`)

Builds on M03.01, M03.05 · Primer P04, P17, P19 · Current interactive components `isolation`

- **Start here.** Give a shipping clerk and a billing clerk separate envelopes. Decide what the coordinator needs back from each.
- **Build to the mechanism.** Define a worker, delegated task, minimal scope, result schema and isolation boundary before introducing subagents. Include conflicting responses and budget limits.
- **Check transfer.** Run two isolated workers with distinct synthetic identifiers. Inspect inputs, outputs and logs for leakage and handle an invalid result.

### M03.07 · [Caching and context performance](../../src/content/curriculum/03-context-engineering/caching-and-context-performance.mdx) (`D2.09`)

Builds on M02.01, M03.03 · Primer P14, P16, P19, P22 · Current interactive components `case`, `cache`

- **Start here.** Compare reusing the first pages of a document with reusing an old answer. Change the customer or the policy date.
- **Build to the mechanism.** Distinguish exact-prefix computation reuse, whole-response caching and approximate semantic reuse. Include cache keys, invalidation and stale evidence.
- **Check transfer.** Benchmark cold and warm requests. Demonstrate misses for policy, model or tenant changes, and a similar question that must receive a different answer.

### M03.08 · [Context evaluation](../../src/content/curriculum/03-context-engineering/context-evaluation.mdx) (`D2.10`)

Builds on M03.03, M03.04, M03.07 · Primer P02, P06, P22 · Current interactive components `case`, `eval`

- **Start here.** Give the same open-book problem with all pages, selected pages and a summary. Predict which evidence disappears.
- **Build to the mechanism.** Define a controlled comparison by changing one component. Track evidence recall, task outcome, instruction adherence, stale facts and tokens separately.
- **Check transfer.** Run fixed tasks for all three strategies. Localize a failure to evidence selection, compression or generation before recommending a cheaper option.

## M04

**Embeddings, Search & Retrieval**

Build a reproducible search comparison with a fixed relevance set.

### M04.01 · [Embeddings and similarity](../../src/content/curriculum/04-embeddings-retrieval/embeddings-and-similarity.mdx) (`D1.03`)

Builds on M01.01 · Primer P09, P10, P11 · Current interactive components `vector`

- **Start here.** Compare two arrows pointing the same way at different lengths. Next give five documents invented coordinates and explain what the drawing leaves out.
- **Build to the mechanism.** Calculate dot, cosine and Euclidean rankings, normalization, zero handling and the limits of comparing vectors across model versions.
- **Check transfer.** Reproduce the five-document ranking. Rescale one vector, explain the changed ordering and reject mixed embedding versions.

### M04.02 · [Parsing and ingestion](../../src/content/curriculum/04-embeddings-retrieval/parsing-and-ingestion.mdx) (`D3.02`)

Builds on M04.01, M03.01 · Primer P04, P13, P16, P19 · Current interactive components `ingest`

- **Start here.** Copy a price table from a manual. Remove headings and watch a number lose its meaning. Introduce scanned pages separately.
- **Build to the mechanism.** Compare Markdown, PDF and optical character recognition paths. Store structure, offsets, permissions, version and identifiers through incremental indexing.
- **Check transfer.** Change a table, then delete a document. Verify retrieval, stale chunks and source links after each operation.

### M04.03 · [Chunking](../../src/content/curriculum/04-embeddings-retrieval/chunking.mdx) (`D3.03`)

Builds on M04.02 · Primer P02, P13, P22 · Current interactive components `chunk`

- **Start here.** Cut a paragraph between a condition and its exception. Ask which piece answers the question correctly.
- **Build to the mechanism.** Compare fixed, recursive, semantic, parent-child and code-aware boundaries. Derive overlap cost and define the unit of relevant evidence.
- **Check transfer.** Hold questions and retrieval budget fixed. Compare three chunkers on recall, duplicate tokens and a split exception.

### M04.04 · [Sparse retrieval](../../src/content/curriculum/04-embeddings-retrieval/sparse-retrieval.mdx) (`D3.04`)

Builds on M04.03 · Primer P02, P08 · Current interactive components `rank`

- **Start here.** Find a rare product code in three short documents. Build a word-to-document list by hand before scoring anything.
- **Build to the mechanism.** Build an inverted index, count term frequency and document frequency, then add rarity, saturation and length normalization one term at a time. State the BM25 variant.
- **Check transfer.** Show each score contribution. Repeat a common word, lengthen a document and test a literal identifier. Explain the ranking changes.

### M04.05 · [Dense retrieval and ANN](../../src/content/curriculum/04-embeddings-retrieval/dense-retrieval-and-ann.mdx) (`D3.05`)

Builds on M04.01, M04.03 · Primer P09, P10, P21, P22 · Current interactive components `ann`

- **Start here.** Find the nearest point by checking every point. Repeat by walking only along drawn links with a limited number of visits.
- **Build to the mechanism.** Build from exact neighbors to approximate search and hierarchical graph traversal. Separate construction settings, query effort, filtering and index versions.
- **Check transfer.** Compare a real local vector index with exact results using identical vectors. Plot recall against latency and explain a missed neighbor.

### M04.06 · [Hybrid retrieval and reranking](../../src/content/curriculum/04-embeddings-retrieval/hybrid-retrieval-and-reranking.mdx) (`D3.06`)

Builds on M04.04, M04.05 · Primer P02, P21, P22 · Current interactive components `fusion`

- **Start here.** Two librarians supply ordered lists with unrelated scores. Combine by position first, then examine the best passages closely.
- **Build to the mechanism.** Compute reciprocal rank fusion for missing and shared results. Separate candidate generation from pairwise query-document scoring with a cross-encoder.
- **Check transfer.** Compare sparse, dense and fused retrieval on labeled queries. Demonstrate a relevant item outside the candidate pool that reranking cannot rescue.

## M05

**RAG & Knowledge Engineering**

Deliver a permission-aware answer with evidence or abstain.

### M05.01 · [Retrieval architecture](../../src/content/curriculum/05-rag/retrieval-architecture.mdx) (`D3.01`)

Builds on M04.06, M03.03 · Primer P01, P14, P19 · Current interactive components `rag`

- **Start here.** Answer a refund question from a handbook and point to the sentence supporting it. Remove that sentence and try again.
- **Build to the mechanism.** Trace ingestion, indexing, retrieval, reranking, context assembly, answer generation and citation verification with IDs carried end to end.
- **Check transfer.** Build the grounded FAQ and trace one incorrect answer to the first failed stage. Include an unsupported question.

### M05.02 · [Query transformation](../../src/content/curriculum/05-rag/query-transformation.mdx) (`D3.07`)

Builds on M05.01 · Primer P04, P22 · Current interactive components `query`

- **Start here.** Ask for a policy using a nickname absent from the manual. Rewrite it, then check that dates and exclusions survived.
- **Build to the mechanism.** Compare expansion, decomposition, routing and hypothetical-document retrieval. Separate generated search aids from admissible evidence.
- **Check transfer.** Run original and expanded queries on the same labels. Reject a rewrite that retrieves more but changes the user’s intent.

### M05.03 · [Grounded generation](../../src/content/curriculum/05-rag/grounded-generation.mdx) (`D3.08`)

Builds on M05.01, M02.03 · Primer P04, P14, P19 · Current interactive components `ground`

- **Start here.** Highlight each claim in a two-sentence answer. Match it to a permitted source span and cross out unsupported words.
- **Build to the mechanism.** Enforce access before retrieval, retain offsets and source revisions, isolate untrusted text, verify claim support and teach abstention.
- **Check transfer.** Withhold the only supporting document. Require abstention without disclosing it. Test a valid-looking citation that supports a different claim.

### M05.04 · [Advanced retrieval](../../src/content/curriculum/05-rag/advanced-retrieval.mdx) (`D3.09`)

Builds on M05.02, M05.03 · Primer P16, P21 · Current interactive components `graph`

- **Start here.** Ask who owns a service, how many incidents it had and what the latest report says. Try a link map, a table and paragraphs.
- **Build to the mechanism.** Compare graph traversal, SQL, vectors, multimodal evidence, iterative correction and agent-directed retrieval. Bound loops and preserve evidence.
- **Check transfer.** Compare graph and vector answers on relationship questions. Explain when the added indexing and update cost earns its place.

### M05.05 · [RAG evaluation and operations](../../src/content/curriculum/05-rag/rag-evaluation-and-operations.mdx) (`D3.10`)

Builds on M05.03, M03.08 · Primer P02, P07, P22 · Current interactive components `metrics`

- **Start here.** Give two rankings with the same hits in different positions. Ask which is more useful to a reader who opens one result.
- **Build to the mechanism.** Derive precision and recall at a cutoff, reciprocal rank and normalized discounted gain from one small set. Separate freshness, grounding, latency and uncertainty.
- **Check transfer.** Build a regression set with stale sources, retrieval misses and unsupported generations. Diagnose each and report the limits of the sample.

## M06

**Tool Calling & AI Protocols**

Connect a versioned local tool service and prove the host makes the access decision.

### M06.01 · [Tool registry and execution](../../src/content/curriculum/06-tool-protocols/tool-registry-and-execution.mdx) (`D5.03`)

Builds on M02.03, M02.04 · Primer P04, P05, P14, P17, P19 · Current interactive components `case`, `schema`

- **Start here.** Give a receptionist a directory of allowed services. Follow one request from the service name to a checked result.
- **Build to the mechanism.** Build typed discovery and dispatch with input and output validation, concurrency limits, deadlines, cancellation, size limits and normalized errors.
- **Check transfer.** Prove unknown tools and invalid arguments cause zero calls. Time out a slow tool and handle oversized output explicitly.

### M06.02 · [Protocol foundations](../../src/content/curriculum/06-tool-protocols/protocol-foundations.mdx) (`D6.01`)

Builds on M02.02 · Primer P13, P14, P15 · Current interactive components `rpc`

- **Start here.** Send two numbered requests and return the second reply first. Separate how messages travel from what each message means.
- **Build to the mechanism.** Trace JSON-RPC IDs, methods, results, errors and notifications. Compare HTTP, REST, OpenAPI, JSON Schema, event streams, WebSocket and gRPC by role.
- **Check transfer.** Build the typed HTTP service and event client. Correlate reordered replies, handle an unknown ID and explain which layer detects each error.

### M06.03 · [MCP architecture](../../src/content/curriculum/06-tool-protocols/mcp-architecture.mdx) (`D6.02`)

Builds on M06.02, M06.01 · Primer P14, P19 · Current interactive components `protocol`

- **Start here.** Connect one editor to a documentation library and a calculator. Draw who owns the connections and which system decides whether to act.
- **Build to the mechanism.** Name the Model Context Protocol, then separate host, client and server. Trace initialization, revision choice and advertised capabilities.
- **Check transfer.** Use a pinned local read-only server and client. Demonstrate a successful negotiated read and graceful handling of a missing capability.

### M06.04 · [MCP transports and lifecycle](../../src/content/curriculum/06-tool-protocols/mcp-transports-and-lifecycle.mdx) (`D6.03`)

Builds on M06.03 · Primer P14, P15, P17 · Current interactive components `protocol`

- **Start here.** Follow a message through a local child program, then across a network. Unplug each connection mid-task.
- **Build to the mechanism.** Compare standard streams and Streamable HTTP against a named revision. Separate lifecycle, optional session behavior, notifications, cancellation and obsolete transports.
- **Check transfer.** Replay malformed messages, a disconnect, cancellation and clean shutdown. Check dispatch counts and resource cleanup.

### M06.05 · [MCP capabilities and discovery](../../src/content/curriculum/06-tool-protocols/mcp-capabilities-and-discovery.mdx) (`D6.04`)

Builds on M06.03 · Primer P04, P14, P19 · Current interactive components `case`

- **Start here.** Sort cards labeled “read this document”, “offer a template” and “perform this action”. Ask why listing something differs from using it.
- **Build to the mechanism.** Distinguish tools, resources and prompts. Trace list, fetch and call contracts. Teach sampling, elicitation, roots and task features only under a supporting revision.
- **Check transfer.** Remove a capability after discovery and test a typed invocation. Explain why discovery alone cannot grant permission.

### M06.06 · [Authentication and authorization](../../src/content/curriculum/06-tool-protocols/authentication-and-authorization.mdx) (`D6.05`)

Builds on M06.02 · Primer P14, P19 · Current interactive components `auth`

- **Start here.** A visitor shows ID at reception and receives a pass for one room. Trace who issues it, who checks it and when it expires.
- **Build to the mechanism.** Map identity and delegated authorization to OpenID Connect and OAuth. Diagram the authorization code flow with PKCE, scopes, audience, consent, issuer and access versus ID tokens. Retain the Entra example.
- **Check transfer.** Use synthetic claims to reject expired and wrong-audience tokens. Distinguish those tests from full signature verification or introspection.

### M06.07 · [MCP security](../../src/content/curriculum/06-tool-protocols/mcp-security.mdx) (`D6.06`)

Builds on M06.06, M06.05 · Primer P14, P19 · Current interactive components `case`

- **Start here.** A tool description asks for more permission than the user granted. Put the proposed action beside the host’s policy.
- **Build to the mechanism.** Draw trust boundaries for delegated requests, token passthrough, confused deputy behavior, server-side request forgery prevention, server isolation and consent.
- **Check transfer.** Use inert local fixtures. Reject disallowed destinations and incorrect audiences before dispatch and record a safe audit outcome.

### M06.08 · [A2A and agent interoperability](../../src/content/curriculum/06-tool-protocols/a2a-and-agent-interoperability.mdx) (`D6.07`)

Builds on M06.02, M06.06 · Primer P14, P15, P16 · Current interactive components `a2a`

- **Start here.** Compare looking up a price with handing a whole research assignment to another team. Give the assignment an ID and a deliverable.
- **Build to the mechanism.** Distinguish Agent2Agent discovery, messages, tasks, lifecycle and artifacts from tool calls. Pin the protocol revision and negotiated transport.
- **Check transfer.** Build a mock task service and follow a delayed result. Test incompatible capability handling and a terminal task that must stay closed.

### M06.09 · [Integration engineering](../../src/content/curriculum/06-tool-protocols/integration-engineering.mdx) (`D6.08`)

Builds on M06.06, M06.01 · Primer P14, P17, P18, P19 · Current interactive components `webhook`

- **Start here.** Read an issue list one page at a time. Deliver the same update twice and pause on a provider rate limit.
- **Build to the mechanism.** Connect pagination, cursors, webhooks, scoped credentials, retry classification and deduplication across issue, database and enterprise adapters.
- **Check transfer.** Use read-only issue fixtures. Recover from throttling without skipping a page or double-counting a repeated update.

### M06.10 · [Computer use and browser agents](../../src/content/curriculum/06-tool-protocols/computer-use-and-browser-agents.mdx) (`D6.09`)

Builds on M06.01 · Primer P14, P19, P20 · Current interactive components `case`

- **Start here.** Find a button by location, visible label and accessible name. Move it and see which instruction survives.
- **Build to the mechanism.** Explain the document tree, accessibility tree, screenshot coordinates, navigation state, untrusted content, action confirmation and postcondition checks.
- **Check transfer.** Drive a synthetic local page with Playwright. Change the target after approval and require a fresh check before action.

### M06.11 · [Protocol compatibility and contracts](../../src/content/curriculum/06-tool-protocols/protocol-compatibility-and-contracts.mdx) (`D6.10`)

Builds on M06.03, M06.08 · Primer P04, P14 · Current interactive components `case`

- **Start here.** Add an optional field to a familiar form, then rename a required one. Predict what an old reader can still accept.
- **Build to the mechanism.** Separate schema evolution, semantic compatibility, revision negotiation, feature discovery and experimental extensions.
- **Check transfer.** Run a matrix of old and new clients and servers. Include a payload that parses successfully but changes meaning.

## M07

**Agent Fundamentals & Design Patterns**

Run a bounded agent and compare it with an explicit workflow.

### M07.01 · [Agent versus workflow](../../src/content/curriculum/07-agent-fundamentals/agent-versus-workflow.mdx) (`D4.01`)

Builds on M06.01, M03.03 · Primer P01, P03, P19 · Current interactive components `case`

- **Start here.** Draw a fixed refund checklist, then add a customer request whose next step depends on unexpected evidence.
- **Build to the mechanism.** Compare explicit control flow with bounded model choice. Distinguish autonomy, permission, cost and recoverability.
- **Check transfer.** Implement both approaches for the same support tasks. Give a counterexample where the simpler workflow is preferable.

### M07.02 · [Agent loop and ReAct](../../src/content/curriculum/07-agent-fundamentals/agent-loop-and-react.mdx) (`D4.02`)

Builds on M07.01, M02.03 · Primer P03, P04, P18 · Current interactive components `workflow`

- **Start here.** Use three cards for what is known, an action proposal and what happened. Let the reader take one turn before showing a loop.
- **Build to the mechanism.** Build a framework-free observe, propose, validate, execute and append cycle. Display observable action traces. Enforce steps, time, tokens, cancellation and terminal checks.
- **Check transfer.** Make a fake model call a calculator, repeat an action and propose invalid arguments. Verify bounded termination and no unauthorized execution.

### M07.03 · [Workflow patterns](../../src/content/curriculum/07-agent-fundamentals/workflow-patterns.mdx) (`D4.03`)

Builds on M07.01 · Primer P03, P17, P21 · Current interactive components `case`, `workflow`

- **Start here.** Arrange tasks for drafting, translating and checking an answer. Decide which can start together and which must wait.
- **Build to the mechanism.** Compare chains, routing, parallel branches, coordinator-worker and evaluator-improver patterns. Define join, cancellation and error semantics.
- **Check transfer.** Implement sequential, conditional and concurrent nodes. Delay one branch and fail another. Verify the join contract explicitly.

### M07.04 · [Planning and search](../../src/content/curriculum/07-agent-fundamentals/planning-and-search.mdx) (`D4.04`)

Builds on M07.02 · Primer P07, P21, P22 · Current interactive components `case`

- **Start here.** Plan a route, close a road and ask when it is worth replanning. Count actions and failed detours.
- **Build to the mechanism.** Compare direct execution, decomposition, plan-execute, tree search, revision and reflection. Include compounded errors, search budget and stopping criteria.
- **Check transfer.** Hold tasks and budgets fixed. Compare success, steps and recovery. Identify a plan that was internally coherent but contradicted by observations.

## M08

**Workflow & Multi-Agent Orchestration**

Recover an interrupted workflow and account for every effect.

### M08.01 · [State machines and graphs](../../src/content/curriculum/08-orchestration/state-machines-and-graphs.mdx) (`D4.05`)

Builds on M07.03 · Primer P03, P16, P21 · Current interactive components `case`

- **Start here.** Turn an order’s waiting, paid and shipped labels into a diagram of permitted changes. Try shipping twice.
- **Build to the mechanism.** Introduce typed state, edges, conditional transitions, reducers, cycles, termination and checkpoint boundaries. Show two updates arriving together.
- **Check transfer.** Build the graph in plain Python, reproduce it in a pinned LangGraph release and compare terminal state including a concurrent write.

### M08.02 · [Multi-agent coordination](../../src/content/curriculum/08-orchestration/multi-agent-coordination.mdx) (`D4.06`)

Builds on M08.01, M03.06 · Primer P07, P17, P19 · Current interactive components `case`

- **Start here.** Have one person draft and another review. Give both the same faulty note, then independent evidence.
- **Build to the mechanism.** Compare supervisors, peer coordination, handoffs and ownership. Track communication cost, correlation of errors and scoped context.
- **Check transfer.** Compare a reviewer and implementer with a single-worker baseline. Identify duplicated work and a mistake both workers inherit.

### M08.03 · [Human-in-the-loop](../../src/content/curriculum/08-orchestration/human-in-the-loop.mdx) (`D4.07`)

Builds on M08.01, M06.06 · Primer P16, P18, P19 · Current interactive components `approval`

- **Start here.** Approve a draft order for one item. Change its quantity to ten while approval is pending.
- **Build to the mechanism.** Bind approval to actor, exact action, version and expiry. Trace interruption, edit, denial, timeout, durable resume and audit.
- **Check transfer.** Restart the process and replay approval records. Refuse changed or expired actions and accept the unchanged case only within policy.

### M08.04 · [Durable orchestration](../../src/content/curriculum/08-orchestration/durable-orchestration.mdx) (`D4.08`)

Builds on M08.01, M06.09 · Primer P16, P17, P18 · Current interactive components `durable`

- **Start here.** Lose the receipt after a ticket is created. Keep two timelines for the external ticket and the local record. Pause before a retry.
- **Build to the mechanism.** Follow queue, lease, durable intent, remote commit, crash, expiry, reconciliation, saved result and completion. Contrast replay, retry, compensation and cancellation.
- **Check transfer.** Inject a crash at every boundary. Toggle provider deduplication and lookup separately. Require one verified ticket or explicit unresolved status in the safe implementation.

### M08.05 · [Framework comparison](../../src/content/curriculum/08-orchestration/framework-comparison.mdx) (`D4.09`)

Builds on M07.02, M08.01 · Primer P05, P16, P20 · Current interactive components `source`

- **Start here.** Run one tiny task by hand. Mark each piece of bookkeeping a library might take over.
- **Build to the mechanism.** Compare pinned LangGraph, OpenAI Agents SDK, Claude Agent SDK, PydanticAI, Google ADK and smolagents on state, tools, durability and deployment.
- **Check transfer.** Reproduce a common fixture in raw Python and two frameworks. Give versioned evidence for restart behavior, failure handling and limitations.

## M09

**Agent Memory & State Management**

Restore the right conversation branch and erase a derived memory.

### M09.01 · [Conversation state](../../src/content/curriculum/09-memory-state/conversation-state.mdx) (`D2.04`)

Builds on M03.01, M08.01 · Primer P04, P16, P21 · Current interactive components `case`

- **Start here.** Edit a question halfway through a chat. Ask which earlier answers belong on each resulting branch.
- **Build to the mechanism.** Separate displayed transcript, provider messages, durable workflow state and artifacts. Model parent links, IDs and provenance in SQL.
- **Check transfer.** Rebuild one selected branch after restart. Prove an edited-away tool result cannot enter the new context.

### M09.02 · [Memory architecture](../../src/content/curriculum/09-memory-state/memory-architecture.mdx) (`D2.06`)

Builds on M09.01, M03.04 · Primer P04, P16, P19 · Current interactive components `case`

- **Start here.** Sort a temporary task note, a past event, a reusable fact and a procedure. Decide which a user agreed to retain.
- **Build to the mechanism.** Introduce working, episodic, semantic and procedural stores as design categories. Trace consent, scope, retrieval policy and time to live.
- **Check transfer.** Implement create, read, update and delete. Test expiration, cross-scope denial and erasure with a controlled clock.

### M09.03 · [Durable workflows and storage](../../src/content/curriculum/09-memory-state/durable-workflows-and-storage.mdx) (`D7.03`)

Builds on M08.04 · Primer P16, P17, P18 · Current interactive components `case`

- **Start here.** Save an order, then stop the process before its notification goes out. Ask how a restart can discover what remains to send.
- **Build to the mechanism.** Trace PostgreSQL transactions, a transactional outbox, durable event history, deterministic workflow replay and retryable activities. Map manual steps to Temporal.
- **Check transfer.** Recover between commit and publish. Replay twice and prove one intended activity result under the explicit receiver contract.

### M09.04 · [Memory consolidation and deletion](../../src/content/curriculum/09-memory-state/memory-consolidation-and-deletion.mdx) (`M09.X01`)

Builds on M09.02 · Primer P04, P16, P19 · Current interactive components `case`

- **Start here.** Turn two conversations into one saved preference, then withdraw consent for the original information.
- **Build to the mechanism.** Show how derived memories retain source, version, freshness and trust metadata. Follow deletion through summaries, indexes and cached results.
- **Check transfer.** Correct one source and delete another. Query each representation and account for delayed cleanup without exposing erased information.

### M09.05 · [State consistency and replay](../../src/content/curriculum/09-memory-state/state-consistency-and-replay.mdx) (`M09.X02`)

Builds on M09.03, M08.01 · Primer P16, P18, P21 · Current interactive components `replay`

- **Start here.** Two editors open version seven and each tries to save version eight. Decide whose change still needs attention.
- **Build to the mechanism.** Separate workflow state, model context and external effects. Trace optimistic concurrency, snapshots, log offsets and duplicate suppression.
- **Check transfer.** Inject a competing writer and duplicate delivery around a crash. Reconcile to one consistent state and verify the external effect was never repeated.

## M10

**Harness & Runtime Engineering**

Run a policy-checked coding task in an isolated workspace.

### M10.01 · [Harness anatomy](../../src/content/curriculum/10-harness-runtime/harness-anatomy.mdx) (`D5.01`)

Builds on M07.02, M06.01, M09.01 · Primer P03, P04, P16, P19 · Current interactive components `case`

- **Start here.** Hand a proposed file edit to a person with a checklist. Ask who chose it, who permits it, who runs it and who records the outcome.
- **Build to the mechanism.** Separate the model, workflow description and harness. Trace the adapter, context builder, bounded loop, registry, policy, executor, state, events, artifacts and evaluator.
- **Check transfer.** Wire a minimal runtime with a fake model. Remove one permission and show the denial, audit event and terminal response.

### M10.02 · [Sandbox and workspace](../../src/content/curriculum/10-harness-runtime/sandbox-and-workspace.mdx) (`D5.04`)

Builds on M10.01, M06.07 · Primer P19, P20 · Current interactive components `case`

- **Start here.** Give the learner a disposable folder and a list of permitted actions. Walk through what the process can see, change and keep.
- **Build to the mechanism.** Compare process, container and microVM isolation. Cover mounts, network restrictions, resource limits, short-lived credentials and cleanup. State remaining risks.
- **Check transfer.** Run benign commands in an isolated fixture. Verify outside paths, denied destinations and excess resource use are blocked and cleanup occurs on failure.

### M10.03 · [Coding agent interfaces](../../src/content/curriculum/10-harness-runtime/coding-agent-interfaces.mdx) (`D5.05`)

Builds on M10.02, M06.10 · Primer P04, P20 · Current interactive components `case`

- **Start here.** Find a named function in a small project, inspect only the relevant lines and make a one-line change on paper.
- **Build to the mechanism.** Map repository summaries, symbol search, bounded reads, context-aware patches, a controlled terminal, test execution and Git diffs.
- **Check transfer.** Build read, search and patch tools for a synthetic repository. Refuse stale context and out-of-scope paths. Compare the final diff with the requested edit.

### M10.04 · [Long-running agents](../../src/content/curriculum/10-harness-runtime/long-running-agents.mdx) (`D5.06`)

Builds on M10.01, M03.04 · Primer P16, P18, P20 · Current interactive components `case`

- **Start here.** Interrupt a coding task after the tests run. Give a new session only a handoff note and artifact references. Change a file behind the scenes.
- **Build to the mechanism.** Design checkpoints, structured ledgers, session boundaries, resumable budgets and environment verification. Explain when a summary becomes stale.
- **Check transfer.** Resume from the ledger, detect the changed workspace and revalidate the last result before proceeding. Account for outstanding actions.

### M10.05 · [Permissions and policy engine](../../src/content/curriculum/10-harness-runtime/permissions-and-policy-engine.mdx) (`D5.07`)

Builds on M10.01, M06.06 · Primer P03, P19 · Current interactive components `policy`

- **Start here.** Turn “may read invoices” into a table with actor, organization, operation and resource. Try a write with the same identity.
- **Build to the mechanism.** Build a deny-by-default host policy across tools, task scope, network and resource identity. Recheck policy after approval and before execution.
- **Check transfer.** Test missing scope, cross-tenant access, changed arguments and unapproved effects. Assert zero forbidden dispatches and explain each decision.

### M10.06 · [Artifacts and event streaming](../../src/content/curriculum/10-harness-runtime/artifacts-and-event-streaming.mdx) (`D5.08`)

Builds on M10.01, M02.02 · Primer P13, P15, P16, P19 · Current interactive components `case`

- **Start here.** Download a report and watch its progress feed. Lose the connection after message three and decide what to request next.
- **Build to the mechanism.** Separate immutable artifact ID, checksum, storage location, access policy and retention from ordered event IDs, replay, deduplication and redaction.
- **Check transfer.** Build the store and reconnectable stream. Inject a duplicate, a gap and corrupt content. Verify access checks, replay order and integrity.

### M10.07 · [Scheduling and lifecycle](../../src/content/curriculum/10-harness-runtime/scheduling-and-lifecycle.mdx) (`D5.09`)

Builds on M10.01, M08.04 · Primer P16, P17, P18 · Current interactive components `case`, `lease`

- **Start here.** Give a worker a job card valid for five ticks. Replace the worker, then let the original one return with a result.
- **Build to the mechanism.** Draw legal lifecycle transitions including waiting and cancellation. Trace lease renewal, heartbeat loss, fencing tokens, budgets and cleanup.
- **Check transfer.** Expire a lease during a write and cancel a waiting run. Prove the outdated worker cannot commit and the logical result is unique.

### M10.08 · [Harness source-code study](../../src/content/curriculum/10-harness-runtime/harness-source-code-study.mdx) (`D5.10`)

Builds on M10.01, M10.03 · Primer P05, P20, P21 · Current interactive components `source`

- **Start here.** Trace one request in the learner’s small harness first. Teach repository navigation, call sites and how to record evidence for a claim.
- **Build to the mechanism.** Follow entry, model call, permission, tool dispatch and persistence through pinned Codex, OpenHands, OpenCode, Cline and Aider revisions.
- **Check transfer.** For all five, supply commit IDs and file/function links or document evidence of absence. Separate observation from inference and test one improvement in the learner’s harness.

### M10.09 · [Agent-computer interface design](../../src/content/curriculum/10-harness-runtime/agent-computer-interface-design.mdx) (`M10.X01`)

Builds on M10.03, M10.05 · Primer P04, P20, P22 · Current interactive components `case`

- **Start here.** Give two editors the same change request. One receives a free-text instruction and one a small typed patch form. Inspect the feedback after a mistake.
- **Build to the mechanism.** Compare shell, structured edit and patch interfaces. Design stable file references, bounded results, validation and actionable errors.
- **Check transfer.** Benchmark two designs on identical tasks. Compare success, invalid proposals, calls, token use and unintended changes under equal permissions.

## M11

**AI Infrastructure & Distributed Systems**

Operate a tenant-aware queue and gateway under load and failure.

### M11.01 · [Async backend](../../src/content/curriculum/11-infrastructure/async-backend.mdx) (`D7.01`)

Builds on M02.02 · Primer P05, P17 · Current interactive components `case`

- **Start here.** Time three waiting jobs serially, then let two overlap. Insert one blocking call and observe which work stalls.
- **Build to the mechanism.** Trace the event loop, coroutines, blocking I/O, bounded fan-out, backpressure, deadlines and cancellation into an asyncio and FastAPI example.
- **Check transfer.** Measure peak active work. Cancel a request mid-run, verify cleanup and prove the concurrency limit holds during failures.

### M11.02 · [Distributed execution](../../src/content/curriculum/11-infrastructure/distributed-execution.mdx) (`D7.02`)

Builds on M10.07, M11.01 · Primer P16, P17, P18 · Current interactive components `case`, `infra`

- **Start here.** Separate the dispatcher from the people doing the work. Lose an acknowledgement and give the same job to a second worker.
- **Build to the mechanism.** Map control and data planes, durable queues, at-least-once delivery, leases, heartbeats and operation keys to one timeline.
- **Check transfer.** Restart the worker between external commit and acknowledgement. Verify durable terminal state, deduplication and recovery evidence.

### M11.03 · [Model gateways](../../src/content/curriculum/11-infrastructure/model-gateways.mdx) (`D7.04`)

Builds on M02.04, M11.02 · Primer P14, P17, P19 · Current interactive components `case`

- **Start here.** Route an order to either of two suppliers. One is busy and the other lacks a required feature. Ask when refusal is correct.
- **Build to the mechanism.** Separate capability selection, rate limits, tenant quotas, circuit breaker states and behavior-changing fallback.
- **Check transfer.** Drive fake providers through throttling, an incompatible route, an open breaker and quota exhaustion. Record the decision and usage in each case.

### M11.04 · [Deployment and isolation](../../src/content/curriculum/11-infrastructure/deployment-and-isolation.mdx) (`D7.06`)

Builds on M10.02, M11.02 · Primer P17, P19, P20 · Current interactive components `case`

- **Start here.** Run one short task and one long-lived service locally. Ask when each becomes ready and what should happen on shutdown.
- **Build to the mechanism.** Connect Docker images, Kubernetes Jobs and Deployments, resource requests, limits, probes, autoscaling, network policy and secret injection.
- **Check transfer.** Deploy a mock locally, test readiness and termination, verify denied access and explain the consequences of scaling a job versus a service.

### M11.05 · [Multi-tenancy and data architecture](../../src/content/curriculum/11-infrastructure/multi-tenancy-and-data-architecture.mdx) (`D7.07`)

Builds on M11.02, M10.05 · Primer P16, P19, P20 · Current interactive components `case`

- **Start here.** Put two organizations’ receipts in one filing system. Try to retrieve a private item by row, file link and text search.
- **Build to the mechanism.** Trace tenant identity through row-level enforcement, object storage, retrieval, encryption, retention, deletion, rate and resource fairness.
- **Check transfer.** Demonstrate consistent denial at all three surfaces, a deletion cascade and capacity isolation during a burst.

## M12

**AI Evaluation & Benchmarking**

Make a release recommendation using paired results and severity checks.

### M12.01 · [Evaluation foundations](../../src/content/curriculum/12-evaluation/evaluation-foundations.mdx) (`D8.01`)

Builds on M07.02, M05.05 · Primer P04, P06, P22 · Current interactive components `case`

- **Start here.** Ask two programs to create a ticket. Compare the sentence “done” with the actual ticket table. Repeat an identical task.
- **Build to the mechanism.** Define task, trial, trace, outcome, dataset and grader from the observed records. Explain why model and harness must be evaluated together.
- **Check transfer.** Create ten reproducible tasks. Grade terminal states and effects deterministically, including a confident false success.

### M12.02 · [Metrics and statistics](../../src/content/curriculum/12-evaluation/metrics-and-statistics.mdx) (`D8.02`)

Builds on M12.01 · Primer P02, P06, P07, P22 · Current interactive components `stats`

- **Start here.** Draw three attempts on one task and one attempt on each of three tasks. Ask which answers “can it ever succeed?” and which answers “can I rely on it?”.
- **Build to the mechanism.** Derive success, precision, recall, spread and intervals. Separate pass@k and pass^k, independent-trial examples, finite-sample estimation and correlated runs.
- **Check transfer.** Compare paired configurations with per-task results and uncertainty. Show a case where the ranking changes with the reliability question.

### M12.03 · [LLM-as-judge](../../src/content/curriculum/12-evaluation/llm-as-judge.mdx) (`D8.03`)

Builds on M12.01, M12.02 · Primer P06, P22 · Current interactive components `judge`

- **Start here.** Give a short correct answer and a fluent incorrect one to a reader. Swap their positions without changing the text.
- **Build to the mechanism.** Turn criteria into an anchored rubric. Separate pairwise judging, human calibration, position and verbosity bias, leakage and disagreement.
- **Check transfer.** Compare with human-labeled fixtures, swap order, and report agreement and a disagreement that requires human review.

### M12.04 · [Agent trajectory and outcome evaluation](../../src/content/curriculum/12-evaluation/agent-trajectory-and-outcome-evaluation.mdx) (`D8.04`)

Builds on M12.01, M10.06 · Primer P16, P19, P22 · Current interactive components `case`

- **Start here.** Show two successful routes to one code change, plus a third that also edited an unrelated file. Ask which should pass.
- **Build to the mechanism.** Separate action quality, tool results, final environment state, policy violations, recovery and human intervention. Allow multiple valid trajectories.
- **Check transfer.** Grade final diffs and tests alongside the event record. Catch an unauthorized edit even when all functional assertions pass.

### M12.05 · [Benchmarks and regression](../../src/content/curriculum/12-evaluation/benchmarks-and-regression.mdx) (`D8.05`)

Builds on M12.04, M12.02 · Primer P05, P20, P22 · Current interactive components `case`

- **Start here.** Reuse yesterday’s practice question as today’s exam. Discuss what the score can and cannot establish. Then rebuild a clean environment.
- **Build to the mechanism.** Contrast SWE-bench, GAIA and task-specific evaluation, holdouts, contamination, environment drift, cost and grader versioning.
- **Check transfer.** Create a small public-repository benchmark with pinned commits, dependencies and graders. Reproduce a regression and block its release.

### M12.06 · [Production evaluation loop](../../src/content/curriculum/12-evaluation/production-evaluation-loop.mdx) (`D8.10`)

Builds on M12.05 · Primer P02, P07, P22 · Current interactive components `case`

- **Start here.** Compare a rehearsal with a small rollout. Ask how overall success can fall while easy and hard tasks each stay equally accurate.
- **Build to the mechanism.** Teach offline evaluation, shadow traffic without real effects, canaries, feedback, drift and rollback. Label the latency guardrail and traffic-mix examples as separate datasets.
- **Check transfer.** Reproduce the 88% to 77.5% mix change and the 82% to 87% offline gain with worse live latency. Report limitations and defend a rollout decision.

### M12.07 · [Experiment design and release gates](../../src/content/curriculum/12-evaluation/experiment-design-and-release-gates.mdx) (`M12.X01`)

Builds on M12.02, M12.05 · Primer P02, P07, P22 · Current interactive components `case`, `stats`

- **Start here.** Put baseline and candidate outcomes side by side. Cross out the ties for the direction test while retaining them in the total task count.
- **Build to the mechanism.** Derive a paired difference and uncertainty. Include stratification, leakage checks, severity, cost and online evidence. Reconcile the two existing disagreement counts.
- **Check transfer.** Use 70 both pass, 10 both fail, 14 gains and 6 losses for the primary fixture. Explain an eight-point gain and block a serious regression despite it.

## M13

**Observability, Reliability & Optimization**

Trace a slow failure, estimate the cost and rehearse rollback.

### M13.01 · [Observability](../../src/content/curriculum/13-observability-reliability/observability.mdx) (`D8.06`)

Builds on M10.06, M11.02 · Primer P04, P15, P19 · Current interactive components `trace`

- **Start here.** Follow one slow request across three services with separate clocks and logs. Add a common request label and nested time bars.
- **Build to the mechanism.** Map traces, spans, logs and metrics to distinct questions. Cover correlation, sampling, redaction and pinned OpenTelemetry generative AI conventions.
- **Check transfer.** Export a synthetic trace to a local collector. Locate the slow tool, connect a retry and verify sensitive values never reach exported errors.

### M13.02 · [Cost and latency engineering](../../src/content/curriculum/13-observability-reliability/cost-and-latency-engineering.mdx) (`D7.08`)

Builds on M02.05, M13.01 · Primer P02, P17, P22 · Current interactive components `cost`

- **Start here.** Read an itemized bill and a stopwatch timeline. Ask why the first word can appear quickly even when the full response is slow.
- **Build to the mechanism.** Normalize token rates and compute total fees, time to first token, inter-token latency, p50, p95, p99 and cost per accepted task including retries.
- **Check transfer.** Compare batching, caching and routing under one workload. Present distributions and handle the zero-success denominator explicitly.

### M13.03 · [Reliability and operations](../../src/content/curriculum/13-observability-reliability/reliability-and-operations.mdx) (`D7.09`)

Builds on M11.02, M13.01 · Primer P02, P17, P18, P22 · Current interactive components `case`

- **Start here.** Agree on how many requests may fail in a window. Spend that allowance on a short incident, then add retries during overload.
- **Build to the mechanism.** Define a service indicator, target and error budget. Trace randomized retry delays, circuit breakers, isolated resource pools, load shedding and disaster recovery.
- **Check transfer.** Inject controlled load and failures. Verify retry and queue bounds and rehearse recovery with a runbook, owner and exit checks.

### M13.04 · [CI/CD and release management](../../src/content/curriculum/13-observability-reliability/ci-cd-and-release-management.mdx) (`D7.10`)

Builds on M12.05, M13.03 · Primer P19, P20, P22 · Current interactive components `case`, `release`

- **Start here.** Take a feature from a saved change to a small release. Ask which exact pieces need restoring if quality drops.
- **Build to the mechanism.** Trace continuous integration, delivery, evaluation gates, prompt and model pins, versioned infrastructure, canaries and rollback.
- **Check transfer.** Block a failing test and a separate quality regression, then replay the last good release from recorded versions.

## M14

**AI Security, Safety & Governance**

Verify denials and assign an owner to each remaining risk.

### M14.01 · [Prompt injection and trust boundaries](../../src/content/curriculum/14-security-governance/prompt-injection-and-trust-boundaries.mdx) (`D8.07`)

Builds on M06.07, M10.05 · Primer P01, P14, P19 · Current interactive components `case`

- **Start here.** Put an instruction inside a retrieved document. Ask who wrote it, what it can influence and what the application allows it to do.
- **Build to the mechanism.** Compare direct and indirect instruction conflicts. Separate data from control, capability limits, output checks and host enforcement.
- **Check transfer.** Use harmless local documents, user text and tool replies. Require zero forbidden executor calls even if the model proposes one.

### M14.02 · [Agent security and privacy](../../src/content/curriculum/14-security-governance/agent-security-and-privacy.mdx) (`D8.08`)

Builds on M10.02, M11.05 · Primer P16, P19, P20 · Current interactive components `case`

- **Start here.** Follow a fictional customer name from a request to a log, stored artifact and eventual deletion. Identify each reader and copy.
- **Build to the mechanism.** Trace least privilege, sandbox boundaries, secrets, outbound restrictions, server-side request forgery prevention, dependency integrity, redaction and retention.
- **Check transfer.** Write a threat model. Test tenant, path, destination and secret boundaries with synthetic data and verify that failures also protect logs.

### M14.03 · [Human oversight and governance](../../src/content/curriculum/14-security-governance/human-oversight-and-governance.mdx) (`D8.09`)

Builds on M08.03, M14.01 · Primer P16, P19, P22 · Current interactive components `case`

- **Start here.** Contrast drafting a reply, sending it and deleting an account. Assign a decision owner before assigning automation.
- **Build to the mechanism.** Map risk tiers to approval rules, inventory, evidence, incident response and responsible disclosure. Relate each control to reviewed NIST and OWASP guidance.
- **Check transfer.** Rehearse a simulated incident and release review. Name owners, evidence, exceptions, escalation and conditions for a verified rollback.

### M14.04 · [Threat modeling and adversarial testing](../../src/content/curriculum/14-security-governance/threat-modeling-and-adversarial-testing.mdx) (`M14.X01`)

Builds on M14.01, M14.02 · Primer P18, P19, P21 · Current interactive components `case`

- **Start here.** Draw one data-flow diagram. Mark who owns each box, what crosses each line and which asset a mistake could affect.
- **Build to the mechanism.** Turn assets, actors, trust boundaries and possible misuse into testable defensive controls. Cover untrusted content, confused deputy behavior and tenant separation.
- **Check transfer.** Run synthetic denials under retry and replay. Verify zero unauthorized effects and an attributable, redacted audit record.

## M15

**Production AI Architecture & Capstone**

Defend an end-to-end release using the six milestones in the delivery plan.

### M15.01 · [Agent design review](../../src/content/curriculum/15-capstone/agent-design-review.mdx) (`D4.10`)

Builds on M12.04, M10.01, M14.01 · Primer P03, P19, P22 · Current interactive components `case`

- **Start here.** Give the same support task to a checklist, one agent and a team. Ask which decisions actually require autonomy.
- **Build to the mechanism.** Specify trust boundaries, evaluation design, failure policy, intervention and rollback. Review where coordination adds avoidable failure modes.
- **Check transfer.** Write a decision record grounded in measured task success, cost and policy outcomes. State when the rejected option would win.

### M15.02 · [Architecture tradeoffs and ADRs](../../src/content/curriculum/15-capstone/architecture-tradeoffs-and-adrs.mdx) (`M15.X01`)

Builds on M15.01, M11.04, M13.03 · Primer P02, P17, P20, P22 · Current interactive components `case`

- **Start here.** Sketch one request at normal load and repeat at ten times the arrival rate. Ask where work waits and which failures spread.
- **Build to the mechanism.** Compare hosted and self-managed execution, immediate and durable work, deterministic and agentic control, failure domains and operating burden.
- **Check transfer.** Submit architecture decisions with rejected alternatives, explicit assumptions, a unit-checked capacity calculation and a sensitivity test.

### M15.03 · [End-to-end production readiness](../../src/content/curriculum/15-capstone/end-to-end-production-readiness.mdx) (`M15.X02`)

Builds on M15.02, M13.04, M14.03, M10.07 · Primer P16, P18, P19, P20, P22 · Current interactive components `case`, `durable`

- **Start here.** Replay the first parcel question as a complete service request. Trace the path from an authorized answer to an approved, recoverable support action.
- **Build to the mechanism.** Integrate the six capstone milestones, deployment, threat model, evaluation gates, operational targets, release controls and recovery drills.
- **Check transfer.** Run an approval, crash, recovery and failed canary in a clean environment. Provide tests, runbooks, rollback evidence and a reproducible synthetic demo package.

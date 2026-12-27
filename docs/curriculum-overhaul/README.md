# Not Just A Wrapper · Curriculum overhaul

**Implementation plan · Baseline `147d816` · Version 4 teaching pass implemented**

See the [implementation and review record](reviews/README.md) for coverage, reproducible checks and open review work. The following plan documents the starting state and intended release criteria.

A reader should be able to arrive without knowing what an API, a probability or a model is, make a useful prediction on the first page, and eventually defend the design of a production agent runtime under failure. Keep that final standard fixed. Change the route to it.

**Begin with [the primer](primer.md).** Prototype the parcel question and the worked grocery example first. Ask a reader to try both without help. Use the results to finish the primer and then the first three core lessons. Avoid duplicating an untested teaching pattern across 88 files.

| Working document | How to use it |
|---|---|
| [Primer specification](primer.md) | 22 optional units, a short starting route, dependency notes, exercises and a worked page. |
| [88 lesson briefs](lessons.md) | Open a module, follow its MDX links and use the proposed opening, technical destination and independent task for each lesson. |
| [Baseline inventory](baseline.json) | Look up a permanent lesson ID to compare the original study, visual and lab requirements with today’s objectives, quiz prompts, lab criteria and source path. Treat this as a fixed snapshot. |
| [Master specification](../../not-just-a-wrapper-v2.md) | Governs the advanced subject matter, interaction requirements and six capstone milestones. This plan changes the assumed starting knowledge. |

## 1. What needs to change

The current primer puts vector length, dot products and matrix multiplication in its first paragraph, then asks readers to apply those tools to attention. The first core walkthrough uses a mask, a loss of 1.386 and gradient descent before teaching the calculation. Later, M08.04 opens with a definition containing “logical operation” and “service contract” before the reader has seen a duplicate ticket.

Three changes address these problems.

1. **Show one problem before naming its machinery.** Start M01.01 with a parcel question. Ask what can be guessed and what must be looked up. Reveal one input, one action and one observable result. The reader can reason about these before needing specialist vocabulary.
2. **Supply missing steps where a reader encounters them.** For a formula, teach what each number represents and where it came from. For a program, show a sample input, the changing values and the expected output. A glossary entry is a reminder. The paragraph must still teach the concept.
3. **Return to the exact engineering requirement.** After intuition, teach the mechanism precisely, implement it, break it in a controlled setting and defend a tradeoff. A reader can skip ahead to the derivation or implementation. Both remain part of the lesson, searchable and available directly.

Assume the learner can read ordinary English and use a browser. Explain mathematical notation, code, terminal commands, networks, databases and deployment concepts when needed. Keep common professional terminology available, spelling out acronyms and teaching meanings before relying on them. No preliminary programming course, cloud account, purchased model access or extra software is needed for the opening route. Label setup for real local integrations separately.

### Baseline to protect

| Measure at the baseline commit | Count | What review must establish |
|---|---:|---|
| Modules / core lessons | 15 / 88 | Same titles, stable keys, slugs, navigation and progress denominator. Six foundational, 36 intermediate and 46 advanced lessons retain their target skills. |
| Direct prerequisite links | 153 | No forward links in the current manifest sequence. Audit what each link actually teaches. Record the reason for adding, changing or removing an edge. |
| Objectives / glossary terms | 176 / 184 | Demonstrate coverage of each skill and concept, including those taught in the prose alone. |
| Quiz questions / lab acceptance statements | 264 / 136 | Map each assessment to the skill and required evidence. Preserve its difficulty and failure conditions. |
| Source entries | 151 | The files label these verified. This inventory has not independently reverified their claims. |
| Core pages with key ideas, walkthrough and cheat sheet | 88 each | Check ordering, numbers, controls and explanations on each surface. |
| Lessons containing a generic case / relying on it alone | 45 / 35 | Explain the existing controls now. Record the proposed replacement in the separate Phase 5.6 backlog. |
| Current editorial status | 88 drafts | Count only reviewed lessons as finished. |

The current lab task and master lab text are identical in 12 lessons. Wording differences in the other 76 are a review queue, not evidence of missing coverage. Some current tasks add useful constraints. For example, M01.01 specifies at least five representative fixtures per task. Keep that requirement.

## 2. How to preserve technical depth

Before editing any lesson, read its brief, complete MDX, lab implementation, downloaded Python example, current quiz and master seed. Use the commit in the inventory to recover original material after editing. The inventory indexes the evidence. The original files also contain derivations, code, explanations, references, lab solutions and corner cases beyond the extracted fields.

For each batch, create a review sheet under `docs/curriculum-overhaul/reviews/` with a row per **distinct** requirement. Use the permanent ID plus a short descriptive key, for example `D1.04/mask-future-positions`. Preserve an original reference and mark one disposition.

| Original evidence | Destination | Proof required |
|---|---|---|
| Master concept, objective or equation | Section anchor and plain-language introduction | Derivation, assumptions, worked values and an unseen problem |
| Existing numerical example, code path or invariant | Code block, downloadable example or integration lab | Recorded expected output and a failing case that becomes a passing test |
| Visual behavior or walkthrough step | Exact control and explanation | Prediction, observable changed state, reset and text equivalent |
| Failure case, operational limit or security check | Failure walkthrough and production decision | Boundary test, diagnosis and mitigation with remaining limitation |
| Quiz skill or lab criterion | New question, rubric and solution | Equivalent or more demanding evidence and explanation of tempting errors |
| Versioned claim or deprecated example | Nearby citation or historical note | Source revision, location, verification date and review result |

Use **retained**, **expanded**, **relocated**, **corrected** or **open**. A relocation needs a working link at the old point of use and must still be assessed. A correction needs the original claim, evidence of the issue, replacement and a regression check. Preserve valuable alternative examples as clearly named variations. Do not preserve factual errors for the sake of matching text. Never silently lower a numerical tolerance, drop a safety check, replace implementation with recognition or turn a required advanced outcome into external reading.

**Example review for M01.03.** Start with values 10, 20 and 40 and weights ½, ¼ and ¼. The result is 5 + 5 + 10 = 20. Say that these weights were supplied for practice. Next show how the model computes the weights. Introduce the query, key and value tables, trace dimensions, derive the scaled scores, mask disallowed positions before softmax, then calculate the output. Perturb a value while holding queries and keys fixed. Show the effect on the result and why the weights stay fixed. Reconnect to positions, multiple heads, residual paths, normalization and the feed-forward network. The final NumPy test must still check row sums within 1e-6, zero future weights and the value-only perturbation. The easy average is preparation for this test.

### Resolve dependencies before writing

Build a concept index from terms in prose, headings, diagrams, objectives, code, captions, quiz distractors and lab instructions. Record the first plain explanation, first use, assumed earlier skill and links to deeper treatment. A list of prerequisite IDs cannot detect a diagram using an unexplained word on the very first screen.

| Dependency to repair | First treatment | Full treatment later |
|---|---|---|
| M01.01 uses token, probability, loss and training | Give one split sentence, a probability bar and one adjustable parameter. Offer P06, P08 and P12 beside the calculation. | Tokenizer in M01.02 and sampling in M01.04 |
| M01.02 uses vectors before the retrieval module | Demonstrate ID to row lookup, teach P09 and explain what is learned. | P10–11 and M01.03, then M04.01 |
| M01.06 recommends retrieval before search | Let a changing price come from a supplied document. Define retrieval and cite the paragraph. | M04–05 |
| M02.02 streams before protocol and async lessons | Assemble one broken message with P13–15 and show a paused request with P17. | M06.02 and M11.01 |
| M03.06 delegates before agent design | Use a fixed coordinator and two functions with limited inputs. Define a worker locally. | M07–08 |
| M03.08 evaluates evidence before ranking metrics | Count relevant passages found and missed, with the denominator visible. | M05.05 and M12.02 |
| M06.01 dispatches tools before M06.06 authorization | Teach identity, permission and default denial using P19. | M06.06–07 and M10.05 |
| M08.04 recovers jobs before database infrastructure | Use one durable table, a receipt and an operation key from P16–18. | M09.03–05 and M11.02 |
| M10.07 leases work before distributed execution | Use one clock, two workers and an expired lease. | M11.02 |
| M12.06 mentions a full capstone before M15 | Evaluate the accumulated synthetic runtime at this point and repeat on the integrated system later. | M15.03 |

Keep core prerequisites acyclic. A forward “learn more” link can enrich a lesson only after the reader has enough information to finish the current task. Make primer links available without marking anything incomplete.

## 3. Lesson authoring and interaction design

Use this order as an editorial guide. Combine short steps where that improves the reading experience. Avoid making every page a stack of identical headings or requiring readers to open a series of disclosures.

1. **A question worth answering.** One familiar problem, one prediction, and an explicit reason to care. Replace intimidating first-screen objectives with observable abilities in plain English.
2. **Check your footing.** Offer one minute of prerequisite practice, a worked answer, and exact links for missing ideas. Do not assess a term introduced later.
3. **First successful attempt.** Solve a tiny example without specialist tools. Ask the learner to explain the result informally. Give the formal name and show where the analogy stops working.
4. **Mechanism.** Reuse those values in text and diagram. Reveal one change per step. Explain the actual algorithm or contract, each symbol, shapes, units, boundary assumptions, and what can be observed.
5. **Guided implementation.** Trace one input manually, then show the smallest runnable Python example. Explain imports, data types, control flow, intermediate state, output and one diagnostic error. Offer a complete tested download. Introduce a real library only after showing the responsibility it takes over.
6. **Practice with less help.** Solve one example together. Give a second with a missing step and an optional hint. Give a third with a changed input or constraint. Require a prediction before running the existing interactive control and explain the observed difference.
7. **Production engineering.** Include an integration boundary, failure trace, recovery decision, correctness or security invariant and a measurable tradeoff relevant to the topic. Distinguish measured results, illustrative numbers and model-specific behavior.
8. **Independent demonstration.** Keep 3–5 retrieval questions with explanations. Cover mechanism, transfer and diagnosis. Include a practical exercise with inputs, success criteria, hints, tests and a worked solution on demand. End with a short recap and an explicit connection to the next problem.

**Writing rules.** Ask “what does this refer to?” for every pronoun in a difficult paragraph. Introduce an acronym after its full name and function. Explain unfamiliar words in glossary definitions too. Read equations aloud in ordinary language, substitute values and show intermediate arithmetic before generalizing. Show the difference between zero, unknown and unavailable. Prefer a diagram of the actual system over an analogy once the reader knows the parts. Do not call difficult steps “obvious”, “trivial” or “just”.

**Recurring example.** Index a small fictitious parcel handbook, answer a customer’s question with evidence, propose a ticket, check permission and approval, recover after a lost receipt, evaluate the outcome and roll back a faulty release. Reuse the same names and IDs across these chapters. Provide a short recap at each entry so skipping ahead is possible. Use a different setting, such as an invoice or a repository edit, for the independent task to test transfer. Keep the existing coding, multilingual, retrieval, protocol and infrastructure examples.

**Technical and editorial reviews are separate.** The technical reviewer solves the original and new tasks, runs both versions where feasible, checks sources and tries a boundary case. The teaching reviewer reads in order, identifies unexplained terms, follows each code line and attempts the unseen problem using only what has been taught. Record actual findings and revisions. Passing automated checks cannot substitute for either review.

## 4. Implementation sequence

Deliver in reviewable batches. The suggested batch sizes are planning choices. Adjust them after the pilot, based on measured writing, verification and learner-testing effort. Never use a word target or a predetermined finish date to decide whether a lesson is complete.

| Order | Work and proposed batch boundaries | Exit evidence |
|---|---|---|
| 0 · Inventory | Freeze the baseline, check MDX against the master, record missing teaching steps and establish review sheets. | Inventory supplied here. Complete the human comparison for each batch before rewriting it. |
| 1 · Primer prototype | P01, P02, P06 and the P09 → P10 → P11 sequence. Test the opening without code and the full route from physical example to calculation. | A first-time reader can distinguish prediction from lookup and solve a new dot product without the formula being supplied. |
| 2 · Complete primer | P03–05, P07–08, P12, P13–15, P16–19, P20–22. Publish the index and targeted return links. | All five original topic groups and all four exercises mapped. Every unit passes the [primer checks](primer.md#primer-release-check). |
| 3 · First core pilot | M01.01–03. Test the progression from plain language to a complete numerical implementation. | One no-background reading test, one programmer review and the three original labs. Revise the primer where learners stumble. |
| 4 · Complete foundations | M01.04–06, M02.01–03, M02.04–06, M03.01–04, M03.05–08. | 20 core lessons through M03. A typed, cancellable provider adapter plus a measured context budget and scoped evidence. |
| 5 · Retrieval | M04.01–03, M04.04–06, M05.01–03, M05.04–05. | 31 cumulative. Ingest a changed document, compare retrieval methods and support or abstain on a new question. |
| 6 · Tools and agents | M06.01–03, M06.04–05, M06.06–08, M06.09–11, M07.01–04, M08.01–03, M08.04–05. | 51 cumulative. Protocol traces, authorization failures, a bounded loop, approval and a recovery drill. Review M08.04 before reusing its explanation elsewhere. |
| 7 · State and harness | M09.01–02, M09.03–05, M10.01–03, M10.04–06, M10.07–09. | 65 cumulative. Branch reconstruction, deletion, replay, policy checks, sandboxed edits and a five-repository comparison. |
| 8 · Infrastructure | M11.01–02, M11.03–05. | 70 cumulative. Controlled load, duplicate delivery, provider failures and tenant isolation. |
| 9 · Evaluation | M12.01–03, M12.04–05, M12.06–07. | 77 cumulative. Reproducible task fixtures, paired analysis, severity veto and defensible rollout decision. |
| 10 · Operations and security | M13.01–02, M13.03–04, M14.01–02, M14.03–04. | 85 cumulative. Redacted traces, unit-checked cost model, fault recovery, rollback and denial evidence. |
| 11 · Integration | M15.01–03, then a clean run from optional primer through final demonstration. | All 88 core briefs reviewed, all six milestones reproduced, no unaccounted advanced outcomes and an explicit list of any outstanding limitations. |

For each batch, use a small sequence of commits for prerequisite repairs and fixtures, lesson and interaction changes, then tests and review evidence. Keep the work on a review branch until its checks pass. Existing pushes to main deploy automatically. Avoid publishing partially connected lessons, modifying account access, or changing the scope of unrelated Phase 5 work.

### Core pilot storyboard

Use three page outlines to test whether the teaching progression works in different situations.

- **M01.01.** Reader predicts the next word and distinguishes prediction from a shipment lookup. Show how examples affect an adjustable value. Introduce tokens, probability, loss and learning with the relevant primer links. Move the lifecycle walkthrough after these ideas. Contrast model families, hosted and open-weight deployment, licenses, privacy and evaluation. End with the three-task decision and five or more fixtures per task.
- **M01.02.** Let the reader divide “the theater” by hand. Show text, bytes, candidate pieces, pair counts, a tie rule, learned merges, the frozen vocabulary, token IDs and a row lookup. Compare a toy tokenizer with a pinned implementation. Label all assumptions about normalization. Test a previously unseen mixed-language input. Explain round-trip differences before asking the learner to diagnose them.
- **M01.03.** Teach weighted averages as in section 2. Keep arithmetic visible while changing one input. After masking, invite a prediction about a future position and test it. Distinguish changing a value from changing a key. Return to the full transformer block and its output. Require the learner to explain a failed row-sum assertion.

### A second calibration point for advanced lessons

Before scaling the pattern past orchestration, teach M08.04 with a ticket timeline. Ask “Did the ticket get created?” exactly when the receipt disappears. Reveal separate columns for the local record, external service, worker and evidence available to the recovering worker. Avoid resolving the uncertainty through narration.

| Injected interruption | Learner must inspect | Safe outcome to justify |
|---|---|---|
| Before a durable intent | Local state and authorization | Resume from a known state, rechecking policy and budget. |
| After intent, before confirmed result | Operation key, provider guarantees and lookup evidence | Retry only under a safe contract or confirm the external result. |
| After the external write, before saving the receipt | External ledger versus local history | Reconcile to one ticket or mark unresolved. A timeout alone cannot establish failure. |
| After saving the result, before acknowledgement | Durable result, lease and redelivery | Return the recorded result without repeating the effect. |

The full exercise still injects failures at every transition. Compare neither protection, provider-supported deduplication alone, reconciliation alone and both together. State what a lookup can prove under the simulated consistency model. Require a Python implementation and assertions. A visual replay is only the rehearsal.

### Capstone continuity

Use the master’s six Agent Runtime Engine milestones as cumulative acceptance checks. The sequence below identifies when the pieces are ready to test. Supply a runnable starting snapshot at each milestone for learners joining later.

| Milestone | Inputs | Required evidence |
|---|---|---|
| 1 · Typed loop | M02, M06, M07 | Fake model invokes a calculator, invalid inputs are denied and step limits terminate. |
| 2 · Context and repository retrieval | M03–05, revisit M10.03 | Permission-aware evidence with file and line provenance, labeled queries and measured recall. |
| 3 · Graph and approvals | M07–09 | Sequential, parallel and conditional paths, changed approval rejection and durable resume. |
| 4 · Harness and workspace | M06, M09–10 | Registry, protocol client, bounded isolated workspace, policy and artifact records. |
| 5 · Distributed execution | M08–11 | Replayable event stream, crash recovery, duplicate and stale-worker handling, cancellation and ambiguous external outcomes. |
| 6 · Production readiness | M12–15 | Versioned evaluations, traces, threat model, load and cost report, architecture decisions, incident drill, rollback and deployment guide. |

Retain the master state model for runs, steps, events, artifacts, approvals and tool executions. Follow one ID from request to terminal event. Demonstrate policy checks outside the model and observable state transitions. Use synthetic data, local fake providers and isolated fixtures. A publishable capstone demo is a learning artifact. The private textbook stays private.

## 5. Engineering work supporting the rewrite

Implement the minimum shared behavior in the primer pilot. Extend it only where the lesson briefs show a repeated need.

| Surface | Proposed change | Compatibility check |
|---|---|---|
| Primer routes | Keep `/primer/` as the entry. Add a separate `primer` MDX collection under `src/content/primer/` and a static `src/pages/primer/[slug].astro`. Reuse Base and the current article typography. | Existing links and bookmarks still work. Each unit has a canonical URL and an index link. A return target must resolve to a known local lesson and anchor. |
| Content schema | In `src/content.config.ts`, add a primer schema for key, slug, title, dependencies, outcomes, exercise, explanation and sources. Add optional `primerRefs` to core lessons during rollout. Require complete mappings for revised batches in validation. | Keep the core prerequisite array restricted to permanent core IDs. Validate primer IDs and cycles independently. Never change the core count or regenerate the master manifest to hold primer entries. |
| Reading support | Add a small static prerequisite block with “Try it”, “Show the steps” and deep links to specific primer explanations. Reuse Term, KeyIdeas, Callout, Compare, Sequence, Stack, Flow and Cheatsheet where useful. | Reader can reach the explanation by keyboard and touch and return to the same section. Key information is still readable without hover. |
| Worked examples | Use native disclosure elements for hints, a small MDX component for paired calculation and explanation, and the existing Walkthrough and Lab components for stateful steps. Provide static table equivalents. | Keep deterministic controls, explicit units, reduced motion, reset and text descriptions. Use a shared fixture or executable assertion for repeated numbers. |
| Lesson shell | In `src/pages/learn/[domain]/[lesson].astro`, put the problem and orientation before unexplained diagrams. Keep objectives measurable and make the outline link to stable sections, code, lab and glossary. | Test first-lab anchor detection, next links, mobile navigation, reading threshold and old links after moving headings. |
| Search | Keep the 88-entry core `/search.json` contract. Add a separate primer index and a labeled group in HeaderTools, with aliases such as “length of a vector”, “norm” and “L2”. | Stable and display IDs still resolve to the same core URL. Check empty results, keyboard selection, focus restoration and cross-index ranking. |
| Progress | Keep the 88 core records and the current learning schema, versioned backups and sync. Primer self-checks need no persistent state. | Increment each materially revised lesson’s content version once when released, currently 3 to 4 for a first rewrite. Verify the update chip, dismissal and renewed completion. Keep notes, dates, bookmarks, review intervals, quiz history and completion distinct from current-version review. |
| Publishing | Build all study material statically in Astro, using existing TypeScript, MDX and Tailwind conventions. Hydrate React only for interactive state. | No new backend, external model calls, tracking, paid services or changes to access policy. Compare page weight and hydration on the pilot against the baseline. |

Do not convert the primer into 22 mandatory chapters or load all its demonstrations on the index. Reuse the existing mathematical rendering tools. Prefer text, tables and small SVG diagrams where a reader can see the entire calculation. Reserve a new interactive view for cases where changing an input helps answer a real question. Check controls against known results, including boundary cases.

### Relationship to remaining Phase 5 work

- **5.6 stays separate.** For each of the 45 case lessons, document the learner prediction, observable state, changed input and independent test before replacing any simulation. Prioritize the 35 where the case is the only registered interaction. Start later implementation with M02 and M03 as planned. Preserve existing lab IDs, exercises and tests during the writing pass unless a separately tested migration is ready.
- **5.7 stays separate.** Track mobile glossary clipping, walkthrough label size and review empty states in the original plan. A defect blocking basic comprehension must be recorded with the affected lesson. Recheck old tooling issues against the current branch before scheduling fixes.
- **Resolve contradictory teaching examples in the relevant lesson batch.** M12.07 mixes 18 gains and 10 losses with 14 gains and 6 losses. Both give a net eight points over 100 pairs but have different uncertainty. Use the 14/6 primary table across all surfaces and keep 18/10 for an explicit contrast. M12.06 describes a rollout guardrail and a changed traffic mix. Give those two examples distinct names, inputs and outcomes.

## 6. Quality gates and handoff

### Per-lesson review sheet

Copy this checklist to the batch record. Keep changes to editorial workflow outside learner progress.

- [ ] Identify permanent key, display number, slug, original and proposed content version, writer, reviewers and batch. Link the source and requirement rows.
- [ ] Record the first surprising word, missing concept and absent worked step in the original. Check all diagrams and assessment language as well as prose.
- [ ] Add the opening problem, beginner explanation, worked steps and independent variant. Teach prerequisites before their first required use.
- [ ] For each original requirement, link the new location and evidence. Resolve every open item or keep the lesson in draft. Check all original lab assertions, units, tradeoffs and safety properties.
- [ ] Recompute numbers and run code. Check narrative, walkthrough, controls, download, answer key and cheat sheet against the same fixture. Distinguish synthetic examples from measured benchmarks.
- [ ] Verify each material claim against the appropriate source. Record exact source location, edition, protocol revision, release or commit and actual review date. Link the evidence near the claim and retain the searchable bibliography.
- [ ] Run the novice and technical reviews. Record the changed example the reader solved, their explanation and remaining errors. Re-estimate reading and lab times from the pilot.
- [ ] Run automated and accessibility checks. Capture results, failures, follow-up issues and the release commit. Advance editorial status only when the review evidence is complete.

### Source policy

Use the master reading list as a discovery index. Check original research for algorithm claims, official specifications for contracts, tagged repositories for implementation behavior, and engineering reports for measured tradeoffs. Pin mutable protocol, provider, framework and deployment examples. Label the environment and date for pricing or throughput examples. Document conflicting sources and scope the claim to a version. Replace obsolete instructions with tested guidance, keeping historical context where it teaches a useful distinction. Never refresh verification dates automatically. A working link does not establish the correctness of a statement.

### Pilot with readers

Test with at least one person new to programming or AI and one experienced engineer learning the topic. For the first pilot, ask the newcomer to explain why a parcel lookup is necessary, calculate a changed basket, decode a new text example and predict a masked position. Ask the engineer to reproduce the numerical result, identify a broken assumption and defend a production choice. Observe without supplying the missing answer. Allow built-in hints during guided practice, then use a fresh independent example.

Record the point of confusion, missing teaching step, attempted repair and retest result. If a learner can repeat a definition but cannot solve the changed example, revise the explanation and retest. Repeat at each module boundary with a different task. Without an actual learner session, label comprehension **untested** and keep it separate from code and editorial checks. Use voluntary feedback and anonymized notes, without adding site telemetry.

### Automated checks

1. Add a coverage check that compares the current manifest with the fixed baseline by permanent ID and verifies all 88 mappings, prerequisite links, required crosswalk fields and destination anchors. Flag changed formulas, removed examples, reduced acceptance criteria and orphaned assessments for human review.
2. Extend content validation for primer links, unique keys, acyclic dependencies, valid return anchors, reviewed source metadata and a core version bump for material revisions. Check missing glossary terms and first-use acronyms as review prompts, with documented exceptions.
3. Extend the existing Python verifier to include primer code and fixtures separately. Test examples in a clean environment against documented versions. Real integrations need an isolated run or an explicit pending result. Mock results cannot certify a live integration.
4. Add browser coverage for the short entry route, primer search, keyboard and touch disclosures, exact return location, changed examples, solution reveals, reduced motion, text equivalents and mobile overflow at 320, 360 and 390 pixels. Check desktop, both themes and zoom. Verify the reading timer and scroll threshold against longer pages.
5. Run the repository checks from the project root after each batch. Build before browser and Python route checks. Preserve the existing test coverage for every lesson, all playground routes, local progress, both backup formats, offline notes, sync conflicts and access rejection.

~~~sh
npm run lint
npm run check
npm test
npm run build:cloudflare
npm run test:browser
python scripts/verify-curriculum.py
python public/labs/agent-runtime.py
~~~

### Rollout and recovery

For each release, report counts for mapped, rewritten, technically verified, learner-tested and published lessons separately. List remaining draft content, unresolved claims and any deferred integration. If a regression occurs, revert the affected content or component in a new commit and rerun the checks. Never reset learner data or reuse a released version number for a different revision.

**Definition of done.** All 22 optional primer units are independently usable. All 88 core lessons have a prerequisite path, a worked and an unseen example, demonstrated engineering evidence, source review and beginner review. All six capstone milestones are reproducible. Every baseline requirement has a tested destination or an explained correction. The course preserves the 88-lesson progress contract.

**First implementation batch.** Create the primer index and the six prototype units in step 1. Include the original primer mapping, one complete P10 worked page, a no-install path, a keyboard-accessible changed-input exercise and tests for returning to a lesson. Review those pages with the reader before commissioning the remaining units.

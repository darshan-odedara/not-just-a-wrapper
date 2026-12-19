# Implementation plan

## Architecture

Astro static output, file-based routes and MDX content collections form the textbook. React islands handle learning state, search, and simulations. Tailwind provides utilities alongside a small token-based CSS layer. The browser owns all personal data in a versioned IndexedDB store. No learner credentials or network inference are needed. A generated search corpus includes full authored lesson bodies. Public URLs are derived from stable module and lesson identifiers.

## Design system

The visual identity is an editorial technical handbook. Use a quiet warm-neutral canvas, near-black ink, a teal accent, crisp borders, and a distinct monospace for IDs, code, and measurements. Provide dark tokens, visible focus states, responsive left curriculum and right lesson outline, generous reading width (72ch), and consistent interactive figure, callout, quiz, and lab treatments. Avoid motion unless it explains state. Respect reduced-motion preferences. Use text equivalents for charts.

## Content model

Each MDX lesson owns its permanent ID, domain, title, slug, level, minutes, explicit prerequisites, objectives, glossary, visualizations, lab acceptance and solution, quiz questions/answers/explanations, source records, review date and content version. The original 88 titles, visual and lab intents are retained in a generated coverage manifest; published content is independently authored. Build validation checks IDs, prerequisites and cycles. Coverage remains incomplete until lesson depth, interactions and citations have been reviewed.

## Reusable interaction families

- Tokenizer: deterministic toy BPE with editable text and merge controls.
- Attention: scaled dot-product, causal mask and numerical matrix.
- Sampling: temperature, cumulative-mass truncation and seeded draws.
- Vector: cosine and Euclidean comparisons with a 2D and 3D view.
- Pipeline: explicit event steps and observable state, pause/reset and speed.
- Context: bounded allocation, provenance and eviction.
- Retrieval: chunking, lexical/dense scoring, ranking metrics.
- Protocol: structured messages, capability negotiation and error states.
- Runtime: queues, leases, retries, cancellation and idempotency.
- Evaluation: repeated trials, scores and uncertainty.
- Security: policy enforcement and synthetic trust boundaries.

## Delivery checklist and session ledger

- [x] Read master specification and confirm 88 stable lesson IDs.
- [x] Establish static routes, schema and coverage validation for authored lessons.
- [x] Implement design tokens, navigation, lesson shell, theme and responsive layout.
- [x] Implement IndexedDB, progress, notes, bookmarks, quizzes, review, import/export.
- [x] Implement full-text search and capstone/project routes.
- [x] Author M01 vertical slice with verified sources, math and interactive labs.
- [ ] Author and verify M02–M15 individually, extending interaction families as required.
- [ ] Verify source revisions, prerequisites, labs and coverage against specification.
- [ ] Run typecheck, build, unit tests and browser tests including accessibility.
- [ ] Record remaining gaps explicitly and commit in incremental units.

The 88 core lessons remain the denominator for completion. Additional prerequisite material should be introduced as optional content where needed. No lesson is considered mastered by merely visiting its page.


## Current coverage

31 authored draft lessons across M01–M05. 57 planned lessons in M06–M15. Each authored draft has its own MDX content, prerequisite IDs, assessment, lab and reference records. All drafts remain pending final review for textbook depth, source version pinning, and lesson-specific visual fidelity. The generated manifest records actual draft status and preserves every master seed.

Current limitations include missing M06–M15 authored content, limited spatial 3D figures, a simplified revision scheduler and limited capstone interactivity. Continue by authoring the tool calling and protocol module and its reusable visualizations. Browser tests initially caught a hydration race in below-the-fold React controls; controls now wait for hydration and storage readiness, and lesson islands hydrate on load.


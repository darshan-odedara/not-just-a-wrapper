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
- [x] Draft all M02–M15 lessons, with reusable interaction families and source records.
- [ ] Verify source revisions, prerequisites, labs and coverage against specification.
- [x] Run lint, typecheck, build, unit tests and browser tests for curriculum, local data, responsive navigation and selected simulations. Full accessibility audit remains open.
- [x] Record remaining gaps explicitly and commit in incremental units.

The 88 core lessons remain the denominator for completion. Additional prerequisite material should be introduced as optional content where needed. No lesson is considered mastered by merely visiting its page.


## Current coverage

88 authored draft lessons across M01–M15. All master lesson IDs have corresponding content files. Each authored draft has its own MDX content, prerequisite IDs, assessment, lab and reference records. All drafts remain pending final review for textbook depth, source version pinning, and lesson-specific visual fidelity. The generated manifest records actual draft status and preserves every master seed.

Current limitations include draft-level depth for many M03–M15 lessons, limited spatial 3D figures, a transparent configurable review scheduler and a single-worker executable capstone fixture rather than a fully hosted runtime lab. Continue with deeper engineering examples, pinned integration tests, source-specific review, and dedicated visualizations where a shared fixture falls short. Browser tests initially caught a hydration race in below-the-fold React controls; controls now wait for hydration and storage readiness, and lesson islands hydrate on load.





## Verification record

- Astro static build generates 96 HTML pages, including all 88 required lesson routes and an optional prerequisite primer.
- The content verifier confirms all 88 master IDs, executes 42 independent Python fixtures and checks 9,614 generated internal links including anchors.
- The standalone capstone fixture passes assertions for stale approval rejection, denial before execution, crash recovery with one remote ticket, and replay.
- ESLint and Astro type checking pass; IndexedDB tests cover persistence, validated backup round trips and configurable review intervals.
- npm audit reports five moderate and four low dependency advisories in the SVG/CSS selector and KaTeX build-time chains; the reported automatic fixes require major downgrades of the selected Astro/MDX and math tooling. Re-evaluate as compatible upstream fixes become available.

Correctness of all lesson-specific production integrations, pinned third-party SDK releases and full accessibility conformance are still pending. Source records are live-checked where used, with dated standards pinned when possible; rolling docs and repository references still need release/commit pinning. Do not promote draft status to reviewed without a content-level acceptance review.

- Playwright ran ten passing tests, including all 88 lesson routes, full-text search, notes/progress reload, backup export/import, mobile navigation and theme, lifecycle controls, crash-recovery effects, quiz scoring and mastery. Regression checks include keyboard focus restoration, 320px layouts, 44 playground figures, retrieval eligibility, replay, exact transition budgets and protocol behavior.

## Review follow-up

The build varies quiz options deterministically while retaining the authored answer key. Immediate successful retries leave the current review date unchanged. The capstone resumes a saved intent without requesting another proposal. D6.01 and D6.07 now have separate JSON-RPC and A2A 1.0 exercises. Both lessons are at content version 2. Existing progress is preserved.

All 88 lessons remain drafts. Shared fixtures still simplify several topics, especially provider abstraction, production evaluation and distributed infrastructure. Automated checks validate structure and selected behavior. They do not establish the correctness of every explanation, reference or lab solution.


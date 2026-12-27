# Curriculum review record

Version 4 covers 88 core lessons across 15 modules. The 22 optional [primer guides](../../../src/content/primer) live outside the learning record. Start with the [parcel question](../../../src/content/primer/asking-a-question.mdx), [counting](../../../src/content/primer/reading-numbers.mdx) and [chance](../../../src/content/primer/chance.mdx). The first lesson then introduces training and prediction. Existing notes, quiz history, bookmarks and completions keep their keys. A prior completion can show an update without losing credit.

## What changed

- The introductory problem, worked steps, practice, hint, feedback, Python trace and independent challenge are stored under each lesson’s `start` field. The text and the primer topics are searchable. The technical goals remain available beneath the example. The original key ideas and walkthrough follow the first two technical sections. The walkthrough has an expandable transcript.
- The [first three lessons](M01.csv) distinguish the paper vocabulary from an actual encoding, distinguish two different attention examples and keep the full engineering tasks. The [durable execution lesson](M08.csv) and simulator show the local and remote records separately. Recovery assumes a lookup can observe a committed ticket immediately. The unsafe configuration is a demonstration of duplicates.
- The [evaluation lessons](M12.csv) distinguish a rehearsal scoring 82% and 87% from a traffic mix producing 88% and 77.5%. The main paired comparison has 70 shared passes, 10 shared failures, 14 gains and six losses. The separate 18/10 comparison also gains eight percentage points. A four-task example tests the arithmetic. Both original quiz explanations are preserved.
- [Six cumulative starting points](../../../src/data/milestones.py) use synthetic inputs and the Python standard library. Run a chosen download from the projects page. Each stage includes earlier examples. The separate [SQLite runtime](../../../public/labs/agent-runtime.py) exercises a restart. The local examples do not operate a live queue, sandbox, identity provider or deployment. The project requirements describe what the learner must build beyond them.

## Evidence and limits

The baseline is [147d816](../baseline.json). Each module CSV has one row per tracked item and an internal destination. Filter by permanent key to read all the evidence for one lesson. The display number follows the current order, so for example M01.03 maps to D1.04. Retained means the original material is present. Expanded means a new teaching step was added. Open means a reviewer must check the task’s meaning and implementation for equivalence. Presence alone cannot certify mastery.

The [concept index](concepts.csv) locates the first literal mention of the 184 glossary entries by section. It is case insensitive and may miss paraphrases. The [review queue](review-queue.csv) flags uppercase terms, including identifiers, units and math notation. Inspect those flags in context. None is an automatic failure. Do not enter observations directly in the generated CSVs. Keep signed findings separately with a permanent key, revision and test date.

[Source access](sources.csv) records all 88 distinct cited locations across 151 original entries. Documentation pages were opened and the specified lines of the pinned repositories were read. The old bibliography’s verification dates are unchanged. This is an access and location check. The 88 lessons still need claim-level sign-off, a beginner trial and an experienced reader’s independent solution under the [review protocol](../README.md). No human study or reading-time calibration is recorded. All lessons remain drafts. No live provider credentials, hosted integrations or learner data are needed to run these checks.

## Local results on 2026-12-27

Lint, type checks and the production asset and Worker build passed. Fourteen unit tests and 25 browser tests passed, including all core pages at phone width, primer layouts at 320, 360 and 390 pixels, enlarged text, both themes, prior completions, backup handling and two-device sync. The Python verifier executed 91 core snippets, nine primer examples, 88 lesson downloads, all six project downloads and the separate runtime. It checked 13,329 generated links. The baseline audit matched 176 objectives, 264 quiz items, 136 acceptance statements, 184 terms, 98 control placements and 151 source entries.

No reader sessions, deployments or production account changes were performed during the overhaul.

## Reproduce locally

Run after installing the repository dependencies. Use Python 3.11 or later. The browser suite uses local Chrome.

~~~sh
npm run lint
npm run check
npm test
npm run build:cloudflare
npm run test:curriculum
python scripts/review-curriculum.py --compare-git
npm run test:browser
~~~

The curriculum command checks the rendered destinations, runs fenced Python and primer SQL, runs the generated downloads and checks links. The Git comparison requires the baseline commit locally. It checks the original assessment payloads and all original nonempty body lines, allowing reordering and three explicitly identified editorial changes in M12. After intentionally editing lessons, rebuild, run `python scripts/review-curriculum.py --write --compare-git` and inspect the diff. The generator leaves this file and the source access record alone.

To repeat the two optional real-library checks, create an isolated environment as described in [the Python guide](../../../src/content/primer/running-python.mdx). Use that environment’s Python for the next commands. The vocabulary is downloaded on its first use.

~~~sh
python -m pip install tiktoken==0.9.0 numpy==2.2.6
python dist/labs/tokenization.py --real
python dist/labs/transformer-and-attention.py --matrix
~~~

Both ran locally with Python 3.13.2. The English, Gujarati, code and mixed strings round-tripped with 2, 4, 3 and 8 tokens respectively. For attention, increasing only the last value by four moved the final output from 5.51744922 to 7.53140859. The first two outputs did not change. Every permitted row summed to one within 1e-6, and the future weights were zero.

## Pilot record to collect

For each learner use a fresh example. Record the task, the point where assistance was needed, the learner’s own explanation, the change to the lesson and a second attempt. Record no identifying details. Start with a new shipment, a changed basket price, a different mixed-language string, a masked value change and a missing ticket receipt. Repeat at each module boundary with the transfer challenge. Keep completion and time estimates unchanged until observations support a revision.

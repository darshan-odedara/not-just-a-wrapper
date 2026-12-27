# Not Just A Wrapper

Interactive learning platform for Applied AI Systems Engineering. Astro statically generates the textbook and React hydrates local learning tools and deterministic visualizations. The core curriculum follows the 88 stable lesson IDs in the master specification.

## Run locally

Requires a Node version accepted by Astro 7 (see the locked dependency version); Python 3.11+ runs the local study fixtures.

~~~powershell
npm ci
$env:ASTRO_TELEMETRY_DISABLED = '1'
npm run dev
~~~

Open the URL reported by Astro. Learning data stays in IndexedDB on the local browser origin. Settings provides backup export/import and customizable review intervals.

## Deploy to Cloudflare

The production Worker is [notjustawrapper.darshanodedara.workers.dev](https://notjustawrapper.darshanodedara.workers.dev/). Cloudflare serves the pre-rendered Astro output from `dist` using Workers Static Assets. The project configuration lives in `cloudflare.config.ts`.

Workers Builds deploys pushes to `main` with `npm run build:cloudflare` followed by `npx cf deploy --prebuilt`. Astro renders the static pages first. The Cloudflare Vite plugin combines those files with the progress API and SQLite-backed Durable Object in Build Output v1. Branch previews and public version URLs are disabled.

### Private study and sync

Cloudflare Access protects the entire Worker, including assets and downloads. Its external policy permits one email through the email PIN provider for a 30-day session. The progress API also verifies the signed Access assertion against the configured issuer, audience and SHA-256 digest of the lowercase owner email. These values identify this deployment. A fork needs its own Access policy, values and production origin in `src/lib/storage/sync.ts`.

On that origin, each browser keeps its own IndexedDB copy. Opening a page, returning to the tab, reconnecting or saving a change triggers a sync. Settings shows the signed-in email and sync status, with controls for retry, sign-out and JSON backup. Signing out keeps the browser copy. Use a trusted browser profile. Only already loaded pages support offline editing.

The client merges each field against the last synchronized copy. Conflicting note text stays together in the notes editor so you can consolidate it. The API accepts a revision and up to 1 MiB of JSON, checks the revision atomically and rejects stale writes so the client can merge again. A reset on production propagates to other devices. Export a backup before resetting. Version 1 backups remain importable.

The Access policy and GitHub build trigger live in Cloudflare. Keep the account on Workers Free and Zero Trust Free. No paid login templates, polling service or external database are required. Protecting the deployment does not change repository visibility.

To deploy manually with an authorized Cloudflare CLI session:

~~~powershell
npm ci
npm run deploy
~~~

## Verification

~~~powershell
npm run lint
npm run check
npm run test
npm run build
npm run test:browser
npm run test:curriculum
~~~

Browser tests use an installed Chrome and a static preview server. The fixture verification script checks every stable core ID, executes fenced Python examples, and verifies generated routes after a build.

## Content and maintenance

The content collection in 'src/content/curriculum' owns lesson text, prerequisite IDs, quizzes, labs and bibliographic records. The manifest in 'src/data/curriculum.json' preserves the master lesson seed requirements and the authored status. After adding or revising a lesson, run 'python scripts/extract-curriculum.py' and check the build.

The [playground](src/pages/playground/index.astro) lists 89 visual labs. To follow one of the 45 lesson-specific examples from its permanent lesson ID to its component, look up the ID in [lesson-labs.json](src/data/lesson-labs.json), then open the matching file under [labs](src/components/labs). The runnable models and teaching prompts live together in [lab-info](src/lib/lab-info). Titles determine playground URLs, so keep existing titles stable when editing the instructions.

The [primer](src/content/primer) contains 22 optional, searchable guides. Every lesson includes a worked introduction, a self-check, code guidance and a separate challenge. The [review record](docs/curriculum-overhaul/reviews/README.md) explains how to compare the current lessons with the original material and rerun the optional library checks.

All 88 lessons have authored study drafts. Editorial depth, individual visualization fidelity and source/version-specific integration labs still need review before calling this an expert-level complete textbook. The implementation ledger in 'docs/implementation-plan.md' records verified milestones and remaining work.

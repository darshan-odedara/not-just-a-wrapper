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

Workers Builds is connected to GitHub and automatically deploys pushes to the `main` branch. It runs `npm run build` followed by `npx cf deploy dist` from the repository root. Preview builds for other branches are disabled.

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
python scripts/verify-curriculum.py
python public/labs/agent-runtime.py
~~~

Browser tests use an installed Chrome and a static preview server. The fixture verification script checks every stable core ID, executes fenced Python examples, and verifies generated routes after a build.

## Content and maintenance

The content collection in 'src/content/curriculum' owns lesson text, prerequisite IDs, quizzes, labs and bibliographic records. The manifest in 'src/data/curriculum.json' preserves the master lesson seed requirements and the authored status. After adding or revising a lesson, run 'python scripts/extract-curriculum.py' and check the build.

All 88 lessons have authored study drafts. Editorial depth, individual visualization fidelity and source/version-specific integration labs still need review before calling this an expert-level complete textbook. The implementation ledger in 'docs/implementation-plan.md' records verified milestones and remaining work.

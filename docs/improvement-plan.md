# Improvement plan, December 2026

This plan comes from testing the live site on desktop (1358 px) and mobile (390 px). The audit covered 111 pages at both widths (222 checks), crawled 200 URLs, and compared the lessons against seehowitworks.dev.

## What already works

- No broken links. All 200 URLs return 200, including the 88 Python fixtures.
- No page scrolls sideways at either width.
- No console errors and no broken images on any page.
- Search, the theme toggle, the mobile tab bar, quiz selection and settings export all work.

## Your three items

### 1. Module thumbnails on the home page

**Problem:**
- On mobile each module card is full width with a tall image, about 250 px each. The home page ends up 8,538 px tall, and the curriculum page 13,290 px.
- The home page lists the 15 modules twice: once in the journey and once in the grid.

**Fix:**
- On mobile, use compact rows: a 56 px art tile, the module id and title, and a small progress ring.
- On desktop, keep the grid but shorten the art band to about 16:9 at half the current height.
- Use the same compact rows in the curriculum page's module headers.
- Choose one of:
  - Fold progress into the journey panels and drop the second list.
  - Keep the list and remove the module links from the journey.

### 2. Visual explainers in every lesson

**Problem:**
- Across all 88 lessons the article bodies contain **one** non-code visual (a KaTeX equation) and **zero** tables.
- Each lesson is 400 to 800 words of plain prose, with a single lab placed after all the text.
- Lessons still say "the explorer below" when the lab is about 1,000 words further down.
- 35 lessons use the generic "case" lab, which is a list of text steps rather than a picture.

**Pattern borrowed from seehowitworks.dev, rebuilt in Unfold:**

| Order | Block | What it is |
|---|---|---|
| 1 | Key ideas | Three bullets replace the lede |
| 2 | Walkthrough | A diagram plus step narration, with Back, Next and Play all controls. Each step lights up one node or edge. |
| 3 | Prose sections | Each section carries an inline figure where the text explains a mechanism |
| 4 | Try it | The lab, placed at the paragraph that refers to it |
| 5 | Cheat-sheet | Symptom to fix rows |
| 6 | Check yourself | The existing quiz |

**Explainer kit (MDX components):**
- Tokens only, a vertical layout under 48rem, and reduced-motion fallbacks.
- `<Walkthrough>`: an SVG node graph with stepped highlights and narration. It stacks the diagram over the text on mobile.
- `<Flow>`: boxes and arrows for pipelines (RAG, ingestion, request path).
- `<Sequence>`: a lane diagram for protocols (JSON-RPC, MCP, A2A, webhooks, approvals).
- `<Compare>`: two approaches side by side, stacked on mobile.
- `<Stack>`: layered diagrams (harness anatomy, model stack, memory tiers).
- `<Cheatsheet>`, `<Callout kind="pitfall|tip">`, `<Steps>`, and styled tables.
- `<Term>`: glossary popovers built from the `glossary` front matter that already exists.

**Rollout:**
1. Build the kit and pilot it on 3 lessons (M01 Tokenization, M05 a RAG lesson, M07 Agent loop) for your review.
2. Roll out module by module, with one walkthrough and one to three inline figures per lesson.
3. Replace the 35 generic case labs with real visual labs over time.

### 3. Playground items as reusable components

**Today:**
- `VisualLab.tsx` is one 44-branch `kind ===` switch.
- Lessons render labs at the end, inside `#simulation`.
- The playground stacks all 44 with no description, grouping or lesson link, and is 27,903 px long on mobile.
- The 45 case labs sit hidden behind a link list.

**Fix:**
- Put one file per lab in `src/components/labs/<id>.tsx`, with a registry `src/lib/labs.ts`. Each entry holds `{ id, title, module, lessons[], summary, howToUse, whatToNotice, load }`.
- Add `<Lab id="tokenizer" />` for use inside MDX, so the lab sits where the text talks about it. Lazy-load it with `client:visible`.
- Rebuild the playground:
  - Group labs by module colourway, with a filter.
  - Show each lab as a card with a collapsible "About this lab" (what it shows, how to use it, what to notice) and links to its lessons.
  - Give each lab its own `/playground/<id>/` page, so the index stays short.
- Move the case labs into the same registry.

## Other issues found

### Bugs

| # | Issue | Where | Fix |
|---|---|---|---|
| B1 | Inline code is cut off on mobile; the JSON-RPC sample runs to 480 px inside a 390 px screen | `/learn/m06/protocol-foundations/` | `overflow-wrap: anywhere` on `.article code` |
| B2 | Display equations break mid-expression on mobile, e.g. "K =" then "XW_K" on the next line | Transformer lesson and other KaTeX lessons | Wrap `.katex-display` in a horizontal scroller |
| B3 | Search ranks badly: "rag" puts "Durable workflows and storage" first (it matches inside "sto**rag**e") and orders results A to Z | Search dialog | Rank whole-word title matches, then module names, then body text |
| B4 | Lesson ids don't match module numbers. M06 lists D5.03 and D6.01, and M02 lists D5.02, D7.05 and M02.X01 | Module pages, curriculum, search | Show `M06.01`-style ids. Progress is keyed by `lessonId`, so keep the stored id and change only what is displayed. |
| B5 | Opening a lesson marks it "in progress" straight away, so a page opened from search becomes "Pick up where you left off" | Today card | Mark progress only after real reading, such as 30% scroll or 60 seconds |

### Mobile

| # | Issue | Fix |
|---|---|---|
| M1 | The home page's first screen is all headline; the Today card (the one primary action) is below the fold | Put the Today card first on mobile, or shorten the hero |
| M2 | Lessons open with a "Browse curriculum" button above the title | Move it into a bottom sheet opened from the breadcrumb |
| M3 | The module path loses its winding shape on mobile, and the grey slabs barely show on the dark background | Keep a gentle sway and use colourway-tinted slabs |
| M4 | Many tap targets are under 32 px: range sliders (8 px track), breadcrumbs and prerequisite links (20 px), the Previous/Next/All modules links, and the footer links (22 px) | Give each a hit area of at least 44 px |
| M5 | The curriculum page tags all 88 lessons "Study draft" | Drop the pill, or show it only on lessons that differ |
| M6 | In the capstone's architecture chips, arrows hang off the end of a row when it wraps | Draw a vertical flow on mobile |
| M7 | The Settings file input is the unstyled browser control ("Choose File No file chosen") | Style it as a button with the file name |

### Design leftovers (Hallmark)

| # | Issue | Fix |
|---|---|---|
| D1 | Every lab, the quiz, Review, Settings and Capstone still use 11.5 px tracked-caps labels with middle dots, e.g. "INTERACTIVE LAB · DETERMINISTIC TOY MODEL" | Use a sentence-case small label, or remove it |
| D2 | Some labs nest cards inside cards (Model lifecycle), and the 3D vector lab draws a tiny figure inside a large empty box | Flatten the layout and size the figure to its box |
| D3 | On desktop, labs are wider than the article column, so the edges don't line up | Match the measure, or deliberately break out to full width |
| D4 | The Review page's empty states are bare text | Add Boxel (sleep mood) and one next step |

## Suggested order

1. **Quick fixes, about 1 session:** B1 to B3, M1 to M7, D1, D3, and item 1 (thumbnails). *Done, December 2026. The middle dots inside lab readouts move to phase 2, together with the lab rebuild.*
2. **Lab system and playground, about 1 to 2 sessions:** item 3. This also moves every lab inline. *Done, December 2026:*
   - The 44 labs and the lesson-case lab live in `src/components/labs/`, one file each.
   - Their descriptions live in `src/lib/lab-info/`, and the catalogue is `src/lib/labs.ts`.
   - Lessons place labs with `<Lab id="…" />`.
   - The playground has an index plus a page for each of its 89 items.
3. **Explainer kit and pilot, about 2 sessions:** item 2 on 3 lessons, then your review. *Built, December 2026.* The pilots are Tokenization (M01), Retrieval architecture (M05) and Agent loop and ReAct (M07). The kit lives in `src/components/explain/`, and lesson MDX can use these components without importing them:
   - `<KeyIdeas>` takes a Markdown list of three takeaways and goes at the top of the lesson.
   - `<Walkthrough title nodes edges steps />` is a stepped diagram.
     - Nodes sit on a `col`/`row` grid. Phones show the grid transposed, so keep wide layouts to 5 columns and 2 to 3 rows.
     - On the tightest grids (wide layouts of 5 or more columns, and phones), keep labels under 14 characters and subtitles under 16.
   - `<Flow steps direction="row" highlight />` is a short pipeline of up to four steps in a row.
   - `<Sequence actors messages />` shows messages between two to four actors, with `tone: "fail" | "ok"`.
   - `<Compare columns />` puts two or three approaches side by side.
   - `<Stack layers />` shows one thing layer by layer.
   - `<Callout kind="pitfall" | "tip" | "note">` is a short aside.
   - `<Cheatsheet rows />` maps symptoms to fixes and goes just before the Summary.
   - `<Term>BPE</Term>` shows the lesson's glossary definition on hover, focus or tap. Use `term="…"` when the visible word differs from the glossary entry.
4. **Content rollout, one module per session:** walkthroughs, figures, cheat-sheets, and replacing the case labs. *Explainers done for all 88 lessons, December 2026. `tests/explainers.test.ts` checks them on every `npm test`. Replacing the 35 generic case labs with visual labs is still open.*
5. **Later:** B4 id display, B5 progress rule, then login and sync once hosting access is decided.

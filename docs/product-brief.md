# Tally: PRD

My PRD for Tally, from the [blueprint template](https://github.com/chaekim96/product-blueprint/blob/main/prd-template.md). Tally shipped before this PRD existed, so it was filled in afterward from the code, the git history, the README and the [case page](https://chaekim.vercel.app/projects/tally) on 2026-12-24.

Anything marked **TBD** needs my input. Nothing here is guessed: if the repo doesn't show it, it says so.

| Field | Value |
| --- | --- |
| Product | Tally |
| One-line pitch | Notes that add up: every line of a to-do list gets a time estimate, so the list becomes an honest picture of the day. |
| Owner | Chae Kim |
| Builder | Claude Code |
| Theme | Sky Product, my shared design system: a sky gradient, ink text, blue for what's active, Poppins throughout |
| Mark accent | `#ff3b30` (see [accents in use](https://github.com/chaekim96/product-blueprint/blob/main/brand/marks.md#accents-in-use)) |
| Portfolio page | `/projects/tally` |
| Loop | 1 (Timely was the first take on the idea) |
| Started | 2026-09-21 (first commit) |

---

## 1. Discover

**Problem in one sentence:** A to-do list says what to do, not how long it will take, so a day can be overbooked before it starts.

**Who has it (be specific):** TBD. The estimator's categories (Work, Build, Study, Errand, Health, Personal, Admin) and the sample notes point to a student who also works and builds side projects, which is me. Is the target user me, MBA students, or knowledge workers in general?

**Evidence it's real:**

1. My own pain: I built [Timely](https://github.com/chaekim96/Google-AI-Studio) for the same problem first, then rebuilt it as Tally.
2. TBD
3. TBD

**What they do today instead:** Plain notes apps and paper lists, and guessing at the time each item takes. TBD: confirm, and name the apps.

### Gate G1: Problem

| Check | Pass? |
| --- | --- |
| Problem fits in one sentence without "and" | Yes |
| A named type of user, not "everyone" | TBD |
| At least 3 pieces of evidence | No (1 of 3) |
| You know the current workaround | Partly |

---

## 2. Define

**Hypothesis:** TBD. A draft to confirm: if every line of a to-do list shows a realistic time estimate, people will plan days they can finish, measured by the share of a day's planned items checked off that day.

**Primary metric (one only):** TBD. Candidate: share of items checked off on the day they were planned. Tally already has check-off and dated notes, but no analytics, so this can't be measured yet.

**Target and timeframe:** TBD

**Core flow:**

1. Start a note (it's titled with today's date).
2. Write tasks, one per line.
3. See an estimate and category appear next to each line.
4. Read the Ledger: total remaining, finish-by time, and capacity for the day.
5. Drag items onto the Day view to schedule them.

**In scope (v1):** from [docs/ROADMAP.md](ROADMAP.md) v0.1, all shipped:

- Notes by day, a line editor with sub-tasks and priority
- Claude estimates with an 80% range, confidence and one of seven categories
- The Ledger and Day view with a capacity meter
- Manual overrides and durations written in the line, honored exactly
- Break a line into 3 to 7 sub-tasks
- Offline heuristic estimates with no key
- Dark mode, Markdown export, JSON backup

**Not doing (v1):** from the roadmap's later versions:

- Sync between devices or accounts (notes stay in browser local storage)
- Actual-vs-estimate tracking or a personal calibration factor
- Recurring notes and templates
- Doing the task itself (the v0.3 execution layer)

**Risks and open questions:**

- **Estimate accuracy is untested.** There's no golden set or eval for the estimator. See G5.
- **User text isn't fenced as data.** The rules are in a system prompt and the output is schema-checked and filtered to the requested ids, but the note's lines go into the prompt as plain text. A lesson from Timely says to wrap them in tags ([lessons](https://github.com/chaekim96/product-blueprint/blob/main/lessons.md)).
- **Cost.** Every estimate is an Opus call. A visitor's own key pays for their use, and the server key needs an access code, so a public visitor without a key only gets offline estimates.

### Gate G2: Brief

| Check | Pass? |
| --- | --- |
| Hypothesis is written and dated | No (draft above, not confirmed) |
| One primary metric with a target | No |
| Core flow is 5 steps or fewer | Yes |
| "Not doing" list has at least 3 items | Yes |

---

## 3. Design

**Theme:** Sky Product, my shared design system, applied 2026-12-27. A sky gradient sits behind frosted panels, with the list in a rounded card. It replaced Tally's own theme (ink on near-white, with Fraunces titles) from 2026-10-11. The layout follows Apple's Human Interface Guidelines (commit of 2026-09-27): sidebar, editor and Ledger in three columns. Appearance follows the system's light or dark setting.

**Accent color (token):** `--fill`, `#0b63b8` in light and `#6bbcff` in dark. It marks what's active: the current note and tab, checked boxes and time meters. Primary buttons use `--ink`. Tokens are in [src/sky.css](../src/sky.css). The build mark keeps its own accent, below.

**Font:** Poppins (titles and body), the system mono font for most times and counts

**Key screens:**

| Screen | Purpose | Primary action |
| --- | --- | --- |
| Notes list | Find a day's notes | New note |
| Editor | Write the list, see each estimate | Add a line |
| Ledger: Summary | See what's left and when you'll finish | Read the finish-by time |
| Ledger: Day | Fit the list into the day | Drag an item onto a time |
| Settings | Key, access code, capacity | Add your own Anthropic key |

**Headline and subhead:** "Notes that add up." / "Write a list. Every line gets a time estimate, and the ledger adds them up."

### Build mark

| Field | Value |
| --- | --- |
| Pictogram (what the build does, no letters) | Four tally strokes and a slash |
| Spark (the one detail that turns white) | The slash |
| Accent and nearest neighbor | `#ff3b30`, nearest Spotify Review Triage at 27.3 |
| `npm run check:mark` result | PASS (2026-12-24) |
| Checked at 16px next to its neighbors | Yes (portfolio home grid) |
| Avoids other companies' logos and colors | Yes |

### Gate G3: Design

Not scored yet. Score with the [design rubric](https://github.com/chaekim96/product-blueprint/blob/main/design-system.md#design-rubric-gate-g3).

| D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

| Brand check | Pass? |
| --- | --- |
| The product uses its own theme, not my Stamp look | Not Stamp, but no longer its own: it uses Sky Product, which is shared across my products |
| The brush name mark doesn't appear anywhere in the product | Yes (removed 2026-10-26) |
| The mark passes `npm run check:mark` | Yes |

---

## 4. Build

**Repo:** [chaekim96/tally](https://github.com/chaekim96/tally)

**Preview URL:** https://tally-lake-seven.vercel.app

**Stack notes:**

- Vite, React 19, TypeScript, Tailwind v4.
- Notes and settings live in browser local storage (`tally.notes.v1`, `tally.settings.v1`). No accounts, no database.
- Vercel functions in `api/` call Claude. Keys stay on the server: the visitor's own key wins, the server key needs the access code, and otherwise the app uses a keyword heuristic.
- Requests are capped at 64 KB, 500 lines of context and 50 estimated lines per call. A Vercel Firewall rule rate-limits `/api/`.

**AI features:**

| Feature | Prompt ID | Model | Called from |
| --- | --- | --- | --- |
| Estimate each line (minutes, range, confidence, category) | none (system prompt in `api/estimate.ts`) | `claude-opus-5` | Server (`api/estimate.ts`) |
| Break a line into 3 to 7 sub-tasks | none (system prompt in `api/breakdown.ts`) | `claude-opus-5` | Server (`api/breakdown.ts`) |

### Gate G4: Build

Checked 2026-12-24 on a local production build (`npm run build` and `vite preview`), with no key, so estimates came from the offline heuristic.

| Check | Pass? |
| --- | --- |
| Core flow works end to end | Yes, with offline estimates. Not checked with a live key. |
| Works at 375px and 1440px | Yes, no sideways scroll at either width |
| No console errors on the core flow | Yes, none |
| No API keys or secrets in client code | Yes. The browser bundle has no key and no Anthropic SDK. |
| Empty, loading and error states exist | Empty: yes ("Notes that add up", "No notes yet"). Error: the client handles the rate-limit 429. Loading: not checked. |
| Data survives a page reload | Yes |

`npm run check` passes (types, and every `api/` function loads under Node).

---

## 5. Evaluate

**AI feature evals:** none yet.

| Feature | Golden set size | Pass target | Result | Date | Model |
| --- | --- | --- | --- | --- | --- |
| Estimate | 0 | 90% | not run | | |
| Break down | 0 | 90% | not run | | |

A golden set needs lines with a known real duration. Timely's 25 cases in [evals/estimate-line-item.json](https://github.com/chaekim96/Google-AI-Studio/blob/main/evals/estimate-line-item.json) are a starting point; they include empty, long, non-English and prompt-injection inputs.

**Usability check:** not run.

| Person | Finished unaided? | Where they got stuck |
| --- | --- | --- |
| | | |

One thing seen while checking G4: offline, "Gym (1h)" kept its hour but was filed under Other, not Health. The heuristic's categories are rougher than Claude's.

### Gate G5: Quality

| Check | Pass? |
| --- | --- |
| Every AI feature meets its pass target | No evals yet |
| Prompt-injection and empty-input cases pass | Not tested |
| At least 3 of 5 users finish the core task unaided | Not run |
| Top usability issue is fixed or logged | Not run |

---

## 6. Ship

**Live URL:** https://tally-lake-seven.vercel.app

**Name and domain check:** the title is "Tally" and og:url matches the live URL. There's no canonical link, and the description and og:title contain em dashes.

**Baseline (day 1) for primary metric:** not recorded (no analytics).

### Gate G6: Launch

| Check | Pass? |
| --- | --- |
| Name, title, meta and canonical URL match | Partly: no canonical link |
| OG image and description set | Yes |
| Analytics tracks the primary metric | No |
| AI calls run on the server | Yes |
| Baseline recorded | No |
| Launch post written and scheduled | TBD |
| Launch post and README pass `eval-copy-review` | README: yes (em dashes removed 2026-12-18). Page meta: no, two em dashes. |

---

## 7. Show it (portfolio)

| Item | Done? | Link or note |
| --- | --- | --- |
| Case page `scripts/projects/tally.py` | Yes | [/projects/tally](https://chaekim.vercel.app/projects/tally) |
| Mark `assets/img/brand/tally.svg`, accent added to marks.md | Yes | `#ff3b30` |
| Share card and touch icon rendered | Yes | |
| Profile README row | Yes | "Seeing your own work" |
| Sample data labeled in every screenshot | Yes | README, 2026-12-18; screenshots retaken 2026-12-27 with the same sample notes. TBD: confirm none of the sample notes are real. |
| Status is honest | Yes | README Status section: no sync, no automated tests |

---

## Decision log

Filled in from commits and the README. The options I weighed at the time weren't written down, so that column says so.

| Date | Decision | Options considered | Why this one |
| --- | --- | --- | --- |
| 2026-09-21 | Rebuild Timely from scratch instead of extending it | Not recorded | A different design, with estimates in a column on the right (case page) |
| 2026-09-22 | A visitor's own key always pays; the server key needs an access code | Not recorded | So the public app can't run up a bill on my key |
| 2026-09-22 | Check that `api/` functions load under real Node before deploy | Not recorded | Imports Vite accepted failed once deployed |
| 2026-09-27 | Follow Apple's Human Interface Guidelines for the UI | Not recorded | TBD |
| 2026-09-28 | Notes belong to a day, with per-day capacity | Not recorded | TBD |
| 2026-12-27 | Replace Tally's own theme with Sky Product | Not recorded | One design system across all my products |

## Results and next loop

**Hypothesis held?** Unclear. No hypothesis was written before building, and there's no metric.

**What we learned:** Test on the runtime you deploy to. Vite and the type checker accepted imports that Node rejected in the deployed functions. This is already in [lessons.md](https://github.com/chaekim96/product-blueprint/blob/main/lessons.md).

**Lesson for the blueprint:** TBD

**Next problem to take into Discover:** the roadmap's v0.3: Tally doing the task, not just sizing it.

## Changelog

| Date | Loop | Change |
| --- | --- | --- |
| 2026-12-24 | 1 | PRD written after the fact from the code, history and case page. G4 checked on a local build. |
| 2026-12-27 | 1 | Theme, accent and font updated for the Sky Product restyle. README screenshots retaken. G4 not rerun. |

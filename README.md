<a href="https://tally-lake-seven.vercel.app">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/readme/header-dark.png">
  <img src="brand/readme/header-light.png" alt="Tally: Knowing how long your to-do list will actually take.">
</picture>
</a>

**[Try it live →](https://tally-lake-seven.vercel.app)**

**Notes that add up.** A personal note-taker where every line you write gets a
time estimate in a ledger column on the right, so a to-do list turns into an
honest picture of your day.

Inspired by [Timely](https://github.com/chaekim96/Google-AI-Studio) (Google AI
Studio), rebuilt from scratch with a different design and a Claude-powered
estimator.

## Screenshots

Screenshots use sample data: the notes and tasks are made up for the demo.

![Tally with sample data: the notes list on the left, a sample note called Haas case competition prep with seven estimated tasks in the middle, and the Ledger's Day view with the tasks on a calendar on the right](docs/screenshots/overview.png)

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/day-view.png" alt="Day view with sample tasks: a 6h capacity meter, three unscheduled items in a tray, and the selected Build the financial model block on the calendar"><br><sub><b>Day view.</b> Capacity meter, an Unscheduled tray, and blocks you can drag, resize or nudge.</sub></td>
    <td width="50%"><img src="docs/screenshots/summary.png" alt="Summary tab for a sample note: 5h 55m remaining, two priority items, totals, a 5:15 PM finish-by time, and time split by category"><br><sub><b>Summary.</b> What's remaining, priorities, finish-by time, and where the time goes.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/dark.png" alt="Tally in dark mode with sample notes"><br><sub><b>Dark mode.</b> Appearance follows the system.</sub></td>
    <td width="50%"><img src="docs/screenshots/sidebar-rail.png" alt="The sidebar minimized to a rail of date tiles beside a sample note"><br><sub><b>Sidebar rail.</b> Minimize the sidebar to date tiles; step through a day's notes with the pager.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/menu.png" alt="The More menu open over a sample note, with sort, hide completed, copy as Markdown and delete"><br><sub><b>More menu.</b> Sort, hide completed, copy as Markdown, delete.</sub></td>
    <td width="50%" align="center"><img src="docs/screenshots/mobile.png" alt="The Day view on a phone, with sample tasks on the calendar" width="46%"> <img src="docs/screenshots/mobile-notes.png" alt="The notes list on a phone, with sample notes grouped by day" width="46%"><br><sub><b>On a phone.</b> The notes list and the Day view.</sub></td>
  </tr>
</table>

## What it does

![Demo with sample tasks: five lines typed into a new note each get an estimate and a category, the Summary shows 3h 55m remaining, and three items are placed on the Day view at 9:15, 10:15 and 11:15](docs/demo.gif)

<sub>Sample tasks, recorded with no API key, so these are the offline estimates (marked `~`). With a key, Claude writes the estimates.</sub>

- **Write like a list.** Title + lines. `Enter` for a new line, `Tab` to make a
  sub-task, `⌘Enter` to check something off.
- **Notes belong to a day.** A new note is titled with its date ("Monday,
  September 28"); a second note that day becomes "(2)". Step through a day's
  notes with ‹ 2 of 3 ›, add another with +, and move a note to another day with
  the date under its title (an automatic title follows the date; a custom one
  stays). The sidebar groups notes by day and minimizes to a rail of date tiles
  (`⌃⌘S`).
- **Priority.** Reminders-style `!` / `!!` / `!!!` from a row's `!` button.
  High-priority titles are bold, Priority First sorts them up, the Summary lists
  them, and the Day view's tray offers them first.
- **Every line gets an estimate.** Claude reads the whole note for context and
  returns the most-likely minutes, an 80% range, a confidence level, and a
  category (Work · Build · Study · Errand · Health · Personal · Admin).
- **The Ledger.** Remaining vs. done, finish-by time, a day-capacity meter,
  where the time goes by category, quick wins (≤15m) and deep-work blocks
  (≥90m).
- **You stay in control.** Click any estimate to override it (`2h30`, `45m`,
  `90`). Write a duration in the line (`Gym (1h)`) and it's honoured exactly.
  Click a category chip to change it.
- **Break down.** `⌘B` on a line asks Claude to split it into 3–7 estimated
  sub-tasks.
- **Notes on every item.** Focus a row (or press `⇧↩`) for an “Add Note” field,
  like Reminders. Notes are sent to Claude with the line, so detail makes the
  estimate tighter.
- **Day view.** The ledger’s Day tab is a calendar-style day. Drag items from
  the Unscheduled tray (or a row’s calendar handle) onto a time, drag blocks to
  move them, drop them back on the tray to unschedule. Without dragging: select
  an item, then tap a time, or use Next Free Time; focused blocks move with
  `↑`/`↓` (15 min, `⇧` for an hour) and `Delete` removes them. Drag a block's
  bottom edge (or `⌥↑`/`⌥↓`, or Shorter/Longer) to change how long it takes.
  Each day has its own capacity: step through days and adjust it with the
  stepper, or go back to the default from Settings.
- **Works offline.** No key? Estimates fall back to a keyword heuristic and are
  marked with `~`.
- Sort by longest/shortest, hide done, search, dark mode, copy as Markdown,
  JSON backup/restore. Notes live in your browser's local storage.

## Stack

- Vite + React 19 + TypeScript, Tailwind v4, lucide icons
- Vercel serverless functions in `api/` (Web-standard `POST(request)` handlers)
- `@anthropic-ai/sdk` with structured outputs (`messages.parse` + zod) on
  `claude-opus-5`. The key never reaches the browser

```
src/            the app
  components/   Sidebar · Editor · ItemRow · Ledger · SettingsDialog
  lib/          ai.ts (fetch wrapper) · heuristic.ts · notes.ts · storage.ts · time.ts
api/            estimate.ts · breakdown.ts · health.ts  (deployed as Vercel functions)
lib/            types.ts (shared contracts) · ai.ts (server-side Claude helpers)
docs/ROADMAP.md what's next, incl. the AI-execution layer
```

## Checks

```bash
npm run check   # typecheck + verify the api/ functions load under real Node ESM
```

`api/` files must use explicit `.js` extensions on relative imports. Vite and
`tsc --noEmit` accept extensionless ones, but Node's ESM loader in a deployed
function does not. `npm run verify:api` catches that before it ships.

## Who pays for estimates

Every model call is paid by exactly one key, chosen per request:

1. **Your own key** (Settings → Your Anthropic API key) always wins and never
   falls back to the server key. Visitors who bring a key pay for their own use.
2. **The server key** (`ANTHROPIC_API_KEY`) is used only when the request also
   carries the **access code** (Settings → Access code) matching
   `TALLY_ACCESS_CODE`. If `TALLY_ACCESS_CODE` isn't set, the server key is
   never used.
3. Otherwise the app runs on offline heuristics.

Requests are also capped: 64 KB body, 500 lines of context, 50 lines estimated
per call (the client batches), and bounded `max_tokens`. A Vercel Firewall
rate-limit rule on `/api/` stops loops before the function runs. As the final
backstop, set a monthly spend limit in the Anthropic Console.

## Run locally

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY and TALLY_ACCESS_CODE
npm run dev                  # http://localhost:5173 (/api/* is served by a Vite plugin)
```

Without a key the app runs in offline (heuristic) mode.

## Deploy

The repo is set up for Vercel (framework preset: Vite). After importing:

1. **Settings → Environment Variables →** `ANTHROPIC_API_KEY` and `TALLY_ACCESS_CODE`
2. Deploy fresh from git (push a commit). The dashboard's *Redeploy* keeps the
   old deployment's env vars.
3. Open the app → Settings → Access code. `/api/health` sent with that code
   reports `serverKeyUsable: true`.

## Shortcuts

| Key | Action |
|---|---|
| `⌘N` | New note |
| `⌘,` | Settings |
| `Enter` / `Backspace` on empty | New line / remove line |
| `Tab` / `⇧Tab` | Indent / outdent (sub-task) |
| `⌘Enter` | Toggle done |
| `⌥↑` / `⌥↓` | Move line |
| `⌘E` | Re-estimate line |
| `⌘B` | Break line into sub-tasks |
| `⇧↩` / `Esc` | Jump into the item's notes / back to the title |
| `↑` `↓` (`⇧` for 1h) · `Delete` | Move or remove a focused block in the Day view |

## Status

- Live on Vercel. The v0.1 features in [docs/ROADMAP.md](docs/ROADMAP.md) are shipped.
- Notes live only in this browser's local storage. There is no sync between
  devices yet; use JSON backup to move them.
- No automated tests. `npm run check` covers types and that the `api/`
  functions load under Node.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md). Next up is an agent that can *do* the
task, not just size it.

---

<p align="center"><a href="https://chaekim.vercel.app"><img src="brand/readme/seal.svg" width="10" height="10" alt=""> <sub>a Chae Kim build</sub></a></p>

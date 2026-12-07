# Mercator — revenue operations console

A CRM back office for a revenue team: pipeline, accounts, contacts, activity and attainment, all reading and writing a real MongoDB database. Built as a dense desktop console first and a phone second, because that is the order the people who use it work in.

## The shape of it

Next.js App Router with TypeScript. Server components read from MongoDB directly; the two writes that matter — moving a deal and logging a note — are server actions that write, then revalidate the routes that show the result. There is no client-side data layer, no fetch-on-mount, no cache to invalidate by hand: the page you see is the row in the database.

```
app/
  page.tsx              overview: KPIs, won revenue, funnel, heatmap, activity
  deals/page.tsx        pipeline board by stage, with a stage change on every card
  contacts/page.tsx     directory, search and health filter
  contacts/[id]/        one contact: activity timeline, deals, account, note form
  reports/page.tsx      attainment, won vs lost, new pipeline, source performance
  team/page.tsx         per-rep cards and a team-wide activity heatmap
  actions.ts            moveDeal, logNote
lib/
  db.ts                 one MongoClient per process, reused
  theme.ts              the Chakra theme: the whole visual language in one file
components/
  charts.tsx            hand-built SVG charts
```

## Why the charts are hand-built

A chart library would have been faster and would have looked like a chart library. The revenue area draws itself with Framer Motion by animating `pathLength`, the funnel bars grow from zero, and the heatmap reveals column by column. That control is the reason the screen has a visual identity rather than a default look, and it costs one dependency less.

## Why the activity heatmap is 52 columns of flex children

The obvious build — a grid of fixed 9px squares — leaves the card two-thirds full at 1440 and looks half-finished. Here each week is a flex child that stretches, and each day cell is a square that grows with its column, so the grid ends where the card ends and the month labels sit on the same percentage scale as the columns. At 390 the grid stops shrinking and scrolls inside its card instead of turning into confetti.

## Why moving a deal is one write

A deal's stage is not independent of its probability and its close date. Moving a deal to `won` without stamping `closedAt` would leave the revenue chart and the attainment table disagreeing with the board, which is the classic way a CRM stops being trusted. `moveDeal` writes stage, probability and close date in one `$set`, then revalidates the board, the overview and the reports. One write, one source of truth, three screens that cannot drift apart.

## Why the numbers are computed from rows, not stored

Attainment, win rate, weighted pipeline and average deal size are all aggregated from deals and activities at request time. Nothing is denormalised into a "stats" document, so there is no nightly job to forget and no stale total to explain. The cost is a handful of aggregations per page load; on this dataset that is a few milliseconds, and correctness is worth more than the milliseconds.

Win rate is won over closed, not won over created — a deal still in negotiation is not a loss. The reports table says "win rate (closed)" and shows the denominator next to the won count, because a number that needs explaining has to explain itself on screen.

## Data

`scripts/seed.mjs` builds a deterministic dataset: 5 reps with quotas, 24 accounts, 70 contacts, 116 deals spread over twelve months, and 2,400 activity records so the heatmap has a year of texture. Run it with `node scripts/seed.mjs` after setting the environment.

```
# .env.local
MONGODB_URI=mongodb+srv://...
MONGODB_DB=mercator
```

The connection string lives in the environment only. Nothing secret is committed.

## Running it

```
npm install
node scripts/seed.mjs
npm run dev
```

## What I would do next

Pagination on the contacts directory beyond the first page, a saved-view system for the pipeline (owner, region, quarter), and audit history on deal stage changes so "who moved this to won" is a query rather than a conversation.

# Signal — Space Boost dashboard (MVP)

A reporting dashboard for Space Boost's window & door clients, built from the
"Signal" blueprint. It reads two main sources — **GoHighLevel** (contacts, calls,
appointments, pipeline) and **Meta Ads** (spend, campaigns, ad sets, ads).

> **Every number is real.** Meta data is synced from the Meta Marketing API into
> `src/data/meta-snapshot.json`. GoHighLevel isn't connected yet, so the Sales
> ops screens show what Meta can measure (lead flow, lead sources, spend pacing,
> pixel health) and list what GoHighLevel will add, without placeholder numbers.

**Client data is never committed** (this repo is public): `scripts/clients.json`,
`src/data/meta-snapshot.json` and `public/creatives/` are git-ignored. Copy
`scripts/clients.example.json` to `scripts/clients.json` and run the sync to
get data locally. Without it the app builds with an empty example roster.

See [`docs/HOSTING_AND_ACCESS.md`](docs/HOSTING_AND_ACCESS.md) for hosting and
per-role logins. **Don't host a build publicly:** the client data is bundled
into the page.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build

# Refresh Meta data (System User token with ads_read)
META_ACCESS_TOKEN=... npm run sync:meta
```

Clients and their ad account ids live in `scripts/clients.json`.

## Screens

| Section | Live now (Meta) | Adds with GoHighLevel |
|---|---|---|
| Overview | Spend, leads, CPL, CTR, CPM, hook rate vs prior period; alerts; client scoreboard | Booked, showed, won |
| Campaigns / Ad Sets | Status, budget, spend, leads, CPL vs prior, targeting | Cost per booked estimate |
| Ads & Creatives | Thumbnails, copy, hook and hold rate, winner board, fatigue flags | Jobs per creative |
| Audience & Placements | Placement, age/gender and region breakdowns | |
| History & Trends | 13 months by month, client × month CPL grid | |
| Call Center | Leads to call, weekday × hour arrival heatmap, after-hours share | Speed to lead, contact rate, setter leaderboard |
| Appointments | Leads feeding each calendar, form vs website | Booked, show and no-show rates |
| Lead Quality | Lead source mix, click-to-lead, website conversion, zero-lead ad sets | Disqualification reasons |
| Pipeline & Revenue | Month-to-date spend, pacing and projection | Close rate, revenue, ROAS |
| Attribution | Click-to-lead path, pixel health, events Meta receives | Schedule / Purchase via CAPI |
| Call AI | (nothing yet) | Call scores, objections |
| Clients / Integrations | Health per client, accounts spending outside the roster, connection status | |

Global filters in the top bar: client and date range (7/30/90 days). Light and dark themes.

## Where data comes from

- `scripts/sync-meta.mjs` pulls everything from Meta (read-only GET calls).
- `src/data/live.ts` computes every metric from the snapshot. Nothing is estimated.

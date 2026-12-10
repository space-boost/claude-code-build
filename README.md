# Signal — Space Boost dashboard (MVP)

A reporting dashboard for Space Boost's window & door clients, built from the
"Signal" blueprint. It reads two main sources — **GoHighLevel** (contacts, calls,
appointments, pipeline) and **Meta Ads** (spend, campaigns, ad sets, ads).

> **Meta data is real** (synced from the Meta Marketing API into
> `src/data/meta-snapshot.json`). Screens that need GoHighLevel (call center,
> appointments, lead quality, pipeline, attribution, call AI) still show sample
> numbers and say so on the page.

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

| Section | What it answers |
|---|---|
| Overview | Spend → leads → booked → showed → won, plus what needs fixing today |
| Call Center | Speed to lead, dials, contact rate, follow-up leak, decay curve, answer-rate heatmap, setter leaderboard |
| Appointments | Booking, show, no-show, cancellation, confirmation effect, upcoming estimates |
| Lead Quality | Unqualified rate, reason codes, duplicates, bad numbers, per-client qualifiers |
| Pipeline & Revenue | Leakage map, close rate three ways, CAC, ROAS, revenue by client |
| Campaigns / Ad Sets | Meta structure judged on booked estimates and jobs, not just leads |
| Ads & Creatives | Hook rate, hold rate, winner board, placement breakdown |
| Attribution | CAPI event ladder, the qualifier filter, `events_out` audit log |
| Call AI | Scorecard pillars, objections, pain points, scored calls |
| Clients | All 19 sub-accounts with health status, and a detail page per client |
| Integrations | GoHighLevel + Meta connection cards (placeholders) |

Global filters in the top bar: client, currency (CAD/USD — revenue is never
blended), and date range (7/30/90 days). Light and dark themes.

## Where real data plugs in

- `src/data/mock.ts` — replace with warehouse queries (same shapes as the blueprint's tables).
- `src/data/selectors.ts` — metric definitions (show rate excludes cancellations,
  speed to lead is a median, etc.). These stay as they are.

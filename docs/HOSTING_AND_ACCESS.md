# Hosting Signal and giving employees their own logins

This is the plan for putting the dashboard online so your team can log in, with
each login seeing only what its role allows. You (owner) see everything,
including Space Boost's own numbers and payments. Employees don't.

## The one rule that matters

**Hiding a menu item is not security.** Today the app is a static site with the
Meta snapshot built into its JavaScript. Anyone who can open the URL can read
every number in it, menu or no menu. So:

- **Do not put the current build on a public URL.**
- Real per-role access needs the data to live on a server that checks who is
  asking *before* it sends anything. That's step 2 below.

## Step 0: make the GitHub repo private

`space-boost/claude-code-build` is currently **public**. The code is safe to
show, but keep business logic private too: GitHub → repo → Settings → General →
Danger zone → *Change visibility* → Private. Client data (roster, Meta snapshot,
thumbnails) is git-ignored either way and is never committed.

## Step 1: private preview this week (no code changes)

Goal: you and a few trusted people can open it, nobody else can. Everyone who
gets in sees the same thing.

1. Create a free **Cloudflare** account and connect this GitHub repo to
   **Cloudflare Pages**. Build command `npm run sync:meta && npm run build`,
   output folder `dist`. Under *Settings → Variables and secrets* add two
   **encrypted** secrets: `META_ACCESS_TOKEN` (the read-only system user token)
   and `CLIENTS_JSON` (the contents of your `scripts/clients.json`). The build
   pulls fresh Meta data each time it runs.
2. In **Cloudflare Zero Trust → Access → Applications**, add the Pages site and
   create a policy: *Allow* → *Emails* → list the people allowed in (or
   *Emails ending in* `@spaceboost.ca`). Free for up to 50 users.
3. People open the URL, enter their email, get a one-time code, and they're in.
   Everyone else is blocked before the site loads.

To refresh numbers, trigger a rebuild. A Cloudflare *Deploy Hook* called from
a free scheduled job (e.g. cron-job.org, every 4 hours) keeps it current
without anyone touching it.

Good enough for: you and managers who may see everything. **Not** good enough
for setters or anyone who shouldn't see Space Boost revenue or payments.

## Step 2: real logins with roles (the build to do next)

Recommended stack. It's cheap and well-trodden, and it fits this app:

| Piece | Tool | Why |
|---|---|---|
| Logins | **Supabase Auth** (email + password or magic link, optional Google) | Free tier, invite-only sign-ups |
| Data | **Supabase Postgres** | Holds the Meta and GoHighLevel data instead of a JSON file in the app |
| Who sees what | **Row Level Security** policies | The database itself refuses rows a role may not read |
| Sync | **Scheduled job** (GitHub Actions cron or Supabase scheduled function) every 4 h | Runs the Meta and GHL syncs and writes to Postgres |
| Site | Cloudflare Pages or Vercel | Static front end; it only ever gets data through Supabase |

Secrets (Meta token, GoHighLevel token) live only in the sync job's secret
store. They never ship to the browser.

### Roles

| | Owner (you) | Manager / media buyer | Setter (call center) | Client (optional, later) |
|---|---|---|---|---|
| Overview, Meta pages (campaigns, ad sets, creatives, audience, history) | ✅ all clients | ✅ all clients | ❌ | ✅ own account only |
| Call Center, Appointments, Lead Quality | ✅ | ✅ | ✅ own stats and the team leaderboard | ❌ |
| Pipeline & Revenue (client revenue) | ✅ | ✅ | ❌ | ✅ own only |
| Attribution, Call AI | ✅ | ✅ | Call AI: own calls only | ❌ |
| Clients list | ✅ | ✅ | names only | ❌ |
| **Space Boost page (our ads)** | ✅ | ❌ | ❌ | ❌ |
| **Agency payments, retainers, MRR** | ✅ | ❌ | ❌ | ❌ |
| Integrations, tokens, user management | ✅ | ❌ | ❌ | ❌ |

How it's enforced:

- A `profiles` table holds each user's `role` and, for clients, their
  `client_id`. You set these from a small admin screen. Sign-ups are invite-only.
- Each data table has a policy. For example, `agency_payments` is readable only
  when `role = 'owner'`, and `meta_daily` rows for clients are readable by
  owner and manager, or by a client user whose `client_id` matches.
- The front end hides menu items by role too, but that's only to keep things
  tidy. The database policy is what actually protects the data.

### Order of work

1. Fix the GoHighLevel token (see the report) and add the GHL sync.
2. Create the Supabase project and tables (`clients`, `meta_daily`, `meta_ads`,
   `ghl_contacts`, `ghl_appointments`, `ghl_opportunities`, `agency_payments`,
   `profiles`), with policies.
3. Move both syncs into a scheduled job that writes to Supabase.
4. Swap the app's data layer (`src/data/live.ts`) from the JSON snapshot to
   Supabase queries. The pages don't change.
5. Add the login screen, role-aware menu and invite screen.
6. Put it behind your domain, e.g. `signal.spaceboost.ca`.

Roughly 1–2 weeks of build. Supabase and Cloudflare are free at this size.

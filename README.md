# Fitness Coach

A personal AI fitness and performance coach — mobile-first, installable PWA. The AI actively prescribes, adapts and reviews training rather than just tracking it. Architecture rationale lives in [docs/architecture.md](./docs/architecture.md); the Strava/Suunto deferral is explained in [docs/strava-notes.md](./docs/strava-notes.md).

## Local setup

```bash
npm install
cp .env.example .env   # then fill in VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
npm run dev
```

Requires Node 20+.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env` (frontend) | Supabase project URL — safe to expose, protected by RLS |
| `VITE_SUPABASE_ANON_KEY` | `.env` (frontend) | Supabase anon key — same |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Function secret | Server-side only — **never** in a frontend-loaded file |
| `OPENAI_API_KEY` | Edge Function secret | Server-side only |
| `OPENAI_MODEL` | Edge Function secret | e.g. `gpt-4.1-mini` — change the coaching model without touching code |

Set Edge Function secrets with:

```bash
supabase secrets set OPENAI_API_KEY=sk-... OPENAI_MODEL=gpt-4.1-mini SUPABASE_SERVICE_ROLE_KEY=...
```

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. `npx supabase login` then `npx supabase link --project-ref <your-ref>`.
3. Apply migrations: `npx supabase db push` (applies everything in `supabase/migrations/` in order).
4. Enable email/password auth in the Supabase dashboard (Authentication → Providers).
5. Generate frontend types: `npx supabase gen types typescript --linked > src/types/db.ts`.
6. Sign up once in the running app, then load historical data:
   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... SEED_USER_EMAIL=you@example.com \
     npx tsx supabase/seed/import_history.ts
   ```

## Deployment

- **Frontend** — [Vercel](https://vercel.com): import the repo, set the two `VITE_` env vars, deploy. HTTPS by default, required for "Add to Home Screen" on iPhone.
- **Backend** — Supabase Cloud hosts Postgres, Auth and Edge Functions directly (`supabase functions deploy`). No separate backend host needed.

## Installing on iPhone

Open the deployed URL in Safari → Share → **Add to Home Screen**. The app then launches standalone (no browser chrome) and works offline for in-progress workouts.

## External integration limitations

Strava/Suunto activity sync is **not implemented** in this version — see [docs/strava-notes.md](./docs/strava-notes.md) for why (unvalidated AI-processing terms in Strava's API Agreement) and the manual-entry fallback that exists today.

## Scope

Out of scope for this build: live Strava sync, automated weekly-review cron, sophisticated goal-forecast modelling, multi-user flows (RLS is ready; nothing else is), calorie/meal/sleep tracking, vector databases, multi-agent AI orchestration. See [docs/architecture.md](./docs/architecture.md) for the full rationale.

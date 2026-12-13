# Architecture

A mobile-first PWA fitness coach: React/TS/Vite/Tailwind frontend, Supabase (Postgres + Auth + Edge Functions) as the sole source of truth, OpenAI reasoning only inside server-side Edge Functions. Full design rationale and the phased build plan live in the planning doc this was built from; this file is the durable reference going forward.

## Stack

React 19 + TypeScript + Vite, Tailwind CSS v4 (CSS-first theme in `src/styles/index.css`), React Router, TanStack Query, Dexie (IndexedDB) for offline persistence, Recharts for analytics, Zod for runtime validation, `vite-plugin-pwa` for the installable PWA shell.

## Project layout

```
src/
  screens/{home,train,coach,progress,profile,auth}/  — one folder per primary screen
  components/ui/        — shared primitives (Button, Card, Chip, NumericStepper, Sheet, BottomNav)
  lib/
    supabase/client.ts  — anon-key client only; the only Supabase import outside Edge Functions
    auth/AuthProvider.tsx
    offline/            — Dexie schema + outbox sync (added in build step 7)
    ai/coachClient.ts   — fetch() wrapper to Edge Functions; frontend never imports an OpenAI SDK
    validation/         — Zod schemas mirroring server-side AI tool contracts
  types/db.ts           — generated via `supabase gen types typescript --linked`
supabase/
  migrations/           — 0001–0005, applied in order
  seed/                 — historical import fixture + script (see below)
  functions/            — Edge Functions (Deno): _shared/, generate-workout/, adjust-workout/,
                           review-session/, coach-chat/, ai-tools/ (shared library modules)
```

## Database

Five migrations, applied in order against the linked Supabase project:

1. `0001_init_core.sql` — profile, coaching preferences, injuries/rehab, exercise & equipment catalogs, creatine check-ins.
2. `0002_training.sql` — programmes, sessions/exercises/sets, cardio intervals, running activities.
3. `0003_ai_coach.sql` — coach conversations/messages/decisions (the audit trail for programme and goal changes).
4. `0004_goals_progress.sql` — fitness goals, goal forecasts, weekly reviews, an `integrations` stub.
5. `0005_rls_policies.sql` — row-level security on every user-owned table; `exercises`/`equipment` stay RLS-off as public catalogs with service-role-only writes.

Design calls worth remembering:
- `exercise_variants` was folded into `exercises` (a variant is just another row with its own `weight_type`).
- `programme_revisions` was folded into `coach_decisions` (`decision_type = 'training_programme_update'`).
- `workout_sessions.import_ref` is the dedup key for the historical importer — separate from `ai_prescription`, which is the AI-generation audit field.
- Prescribed vs. actual weight/reps are always separate columns; completed sets are never rewritten, only corrected with an explicit `corrected_at` + `correction_reason`.

## AI architecture

Four deployed Edge Functions — `generate-workout`, `adjust-workout`, `review-session`, `coach-chat` — each importing the brief's 14 named "tools" as plain TS modules under `supabase/functions/ai-tools/` rather than 14 separate HTTP functions. `coach-chat` is the only one exposing every tool to the model; the other three expose only what they need, which keeps the hot Train-screen path fast and limits prompt-injection surface.

Every Edge Function:
1. Verifies the caller's Supabase JWT to derive `user_id` server-side.
2. Uses the service-role client, still scoped manually to that `user_id` (defense in depth).
3. Calls OpenAI with structured outputs (`response_format: json_schema`) and function-calling — never free-form text parsed by regex.
4. Validates every response against a Zod schema (`_shared/toolSchemas.ts`) before any Postgres write or client render.

`adjust_remaining_workout` only ever writes rows where `workout_sets.status = 'pending'` — enforced with a SQL `WHERE` clause, not just prompt instruction, so completed sets are structurally unreachable.

`OPENAI_MODEL` is a single Edge Function secret read once in `_shared/openai.ts` — change models without touching application code.

## Offline-first

Dexie (`src/lib/offline/db.ts`) holds the in-progress session plus an outbox of pending writes. Every "Complete Set" writes to IndexedDB first (instant, offline-safe), then attempts an immediate Supabase upsert if online, or queues it if not. Reconnect replays the outbox oldest-first; all writes are upserts on unique keys (`workout_sessions(user_id, local_uuid)`, `workout_sets(workout_exercise_id, set_number)`), so replays can't double-insert. If the AI API is unreachable mid-session, the UI keeps the already-loaded prescription rather than fabricating an adjustment.

## Historical data import

`supabase/seed/fixtures/historical_seed.json` encodes known prior training history (see the file itself) with explicit `null` for every unknown value — never inferred. `supabase/seed/import_history.ts` is the one reusable, idempotent path for loading it (and any future historical batch) — dedup is via `workout_sessions.import_ref`. Run with:

```bash
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... SEED_USER_EMAIL=you@example.com \
  npx tsx supabase/seed/import_history.ts
```

## Strava / Suunto

Deferred past this build — see [docs/strava-notes.md](./strava-notes.md). The schema (`running_activities`, `integrations`) is import-ready; no live sync code exists yet.

## Security

- Frontend env is `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` only — safe to ship because RLS gates every table.
- `OPENAI_API_KEY`, `OPENAI_MODEL`, `SUPABASE_SERVICE_ROLE_KEY` are Edge Function secrets (`supabase secrets set`), never in any committed file.
- Edge Function logs include user id, function name, latency and token usage — never full prompt/response bodies (those carry profile/injury detail).

## Deployment

Frontend → Vercel (static Vite build, HTTPS by default — required for iPhone "Add to Home Screen"). Backend → Supabase Cloud hosts Postgres, Auth and Edge Functions directly; no separate backend host is needed.

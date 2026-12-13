-- Fitness goals/forecasts, weekly reviews, and an integrations stub (no live sync yet).

create table fitness_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  metric text not null,
  baseline_value numeric,
  target_value numeric not null,
  status text not null default 'proposed' check (
    status in (
      'proposed', 'accepted', 'rejected', 'on_track', 'ahead', 'behind',
      'insufficient_data', 'achieved', 'abandoned'
    )
  ),
  target_date date, -- estimated, nullable — never fabricate precision
  ai_explanation text,
  proposed_at timestamptz not null default now(),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table goal_forecasts (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references fitness_goals(id) on delete cascade,
  forecast_date date not null,
  projected_value numeric,
  projected_achievement_date date,
  confidence text check (confidence in ('low', 'medium', 'high', 'insufficient_data')),
  basis_notes text,
  created_at timestamptz not null default now(),
  unique (goal_id, forecast_date)
);

create table weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  summary text,
  training_balance jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

-- Stub only — no OAuth flow or sync job writes to this yet. See docs/strava-notes.md
-- for why live Strava/Suunto sync is deferred past this build.
create table integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('strava', 'suunto_file_import')),
  status text not null default 'not_connected' check (
    status in ('not_connected', 'pending', 'connected', 'error')
  ),
  created_at timestamptz not null default now(),
  unique (user_id, provider)
);

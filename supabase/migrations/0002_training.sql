-- Training programmes, workout sessions/exercises/sets, cardio intervals, running activities.

create table training_programmes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Default Programme',
  sessions_per_week int not null default 5,
  structure jsonb not null default '[]', -- flexible list of session-type slots, not day-bound
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  programme_id uuid references training_programmes(id) on delete set null,
  session_type text not null check (session_type in ('upper', 'lower', 'cardio', 'run', 'custom')),
  status text not null default 'in_progress' check (status in ('in_progress', 'completed', 'abandoned')),
  prescribed_by text not null default 'ai' check (prescribed_by in ('ai', 'manual')),
  ai_prescription jsonb,
  checkin jsonb,
  import_ref text unique, -- set only by the historical importer, for idempotent re-runs
  local_uuid uuid,        -- client-generated id, used for offline dedup
  started_at timestamptz,
  completed_at timestamptz,
  total_duration_seconds int,
  overall_difficulty text check (overall_difficulty in ('easy', 'comfortable', 'hard', 'maximum')),
  ai_assessment text,
  created_at timestamptz not null default now(),
  unique (user_id, local_uuid)
);

create table workout_exercises (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions(id) on delete cascade,
  exercise_id uuid not null references exercises(id),
  order_index int not null,
  superset_group int,
  is_warmup boolean not null default false,
  prescribed_sets int,
  prescribed_reps_min int,
  prescribed_reps_max int,
  prescribed_weight_kg numeric,
  prescribed_rest_seconds int,
  substituted_from uuid references exercises(id),
  created_at timestamptz not null default now()
);

create table workout_sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references workout_exercises(id) on delete cascade,
  set_number int not null,
  is_warmup boolean not null default false,
  prescribed_weight_kg numeric,
  prescribed_reps int,
  actual_weight_kg numeric,
  actual_reps int,
  status text not null default 'pending' check (status in ('pending', 'completed', 'skipped')),
  difficulty text check (difficulty in ('easy', 'comfortable', 'hard', 'maximum')),
  completed_at timestamptz,
  corrected_at timestamptz,
  correction_reason text,
  local_uuid uuid,
  created_at timestamptz not null default now(),
  unique (workout_exercise_id, set_number)
);

create table cardio_intervals (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references workout_exercises(id) on delete cascade,
  interval_number int not null,
  modality text not null check (modality in ('bike', 'row', 'skierg')),
  prescribed_duration_seconds int,
  actual_duration_seconds int,
  prescribed_distance_m numeric,
  actual_distance_m numeric,
  avg_power_watts numeric,
  perceived_exertion int check (perceived_exertion between 1 and 10),
  created_at timestamptz not null default now(),
  unique (workout_exercise_id, interval_number)
);

create table session_feedback (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions(id) on delete cascade,
  hip_discomfort int check (hip_discomfort between 0 and 10),
  overall_notes text,
  created_at timestamptz not null default now(),
  unique (session_id)
);

-- Generic enough for manual entry now; Strava/file-import later (see docs/strava-notes.md).
create table running_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null default 'manual' check (source in ('manual', 'strava', 'file_import')),
  external_id text,
  started_at timestamptz not null,
  distance_m numeric,
  duration_seconds numeric,
  avg_pace_sec_per_km numeric,
  avg_heart_rate int,
  elevation_gain_m numeric,
  perceived_exertion int check (perceived_exertion between 1 and 10),
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, source, external_id)
);

create index workout_sessions_user_started_idx on workout_sessions (user_id, started_at desc);
create index workout_sets_exercise_set_idx on workout_sets (workout_exercise_id, set_number);
create index running_activities_user_started_idx on running_activities (user_id, started_at desc);

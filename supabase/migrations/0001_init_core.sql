-- Profile, coaching preferences, injuries/rehab, catalog tables, creatine check-ins.
-- See docs/architecture.md for the schema rationale.

create extension if not exists pgcrypto;

create table profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  age int,
  sex text,
  height_cm numeric,
  fitness_background text,
  long_term_objectives text,
  weekly_gym_target int not null default 3,
  weekly_run_target int not null default 2,
  takes_creatine boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table body_weight_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null,
  weight_kg numeric not null check (weight_kg > 0),
  source text not null default 'manual' check (source in ('manual', 'ai_estimate')),
  created_at timestamptz not null default now(),
  unique (user_id, recorded_at)
);

create table coaching_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  preference_type text not null,
  key text not null,
  value jsonb not null,
  is_permanent boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, preference_type, key),
  constraint temporary_prefs_expire check (is_permanent or expires_at is not null)
);

create table injuries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  status text not null default 'active' check (status in ('active', 'monitoring', 'resolved')),
  notes text,
  physio_instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create table rehabilitation_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  injury_id uuid references injuries(id) on delete set null,
  name text not null,
  cue_notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Global catalog tables (not user-scoped) — see 0005 for RLS treatment.
create table equipment (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text
);

create table exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  movement_pattern text not null check (
    movement_pattern in ('push', 'pull', 'hinge', 'squat', 'carry', 'rehab', 'cardio')
  ),
  muscle_groups text[] not null default '{}',
  weight_type text not null check (
    weight_type in ('per_dumbbell', 'total_barbell', 'bodyweight', 'machine_stack', 'none')
  ),
  equipment_id uuid references equipment(id),
  is_rehab boolean not null default false,
  unit text not null default 'kg' check (unit in ('kg', 'lb')),
  created_at timestamptz not null default now(),
  unique (name, weight_type)
);

create table daily_creatine_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  checkin_date date not null,
  taken boolean not null,
  recorded_at timestamptz not null default now(),
  corrected boolean not null default false,
  unique (user_id, checkin_date)
);

-- Persistent AI Coach chat + the auditable decision trail for programme/goal/preference changes.

create table coach_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table coach_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references coach_conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system', 'tool')),
  content text,
  tool_calls jsonb,
  created_at timestamptz not null default now()
);

-- A "training_programme_update" row here doubles as the programme-revision audit trail,
-- rather than a separate programme_revisions table.
create table coach_decisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid references coach_conversations(id) on delete set null,
  decision_type text not null,
  payload jsonb not null,
  requires_confirmation boolean not null default false,
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create index coach_messages_conversation_idx on coach_messages (conversation_id, created_at);

-- Row-level security. Every user-owned table is scoped to auth.uid(), either directly
-- or (for child tables with no user_id column) via a join to its owning parent.
-- exercises/equipment are global catalogs: RLS stays off, writes are service_role-only
-- via REVOKE below (no insert/update/delete policy is granted to `authenticated`).

alter table profiles enable row level security;
alter table body_weight_records enable row level security;
alter table coaching_preferences enable row level security;
alter table injuries enable row level security;
alter table rehabilitation_exercises enable row level security;
alter table daily_creatine_checkins enable row level security;
alter table training_programmes enable row level security;
alter table workout_sessions enable row level security;
alter table workout_exercises enable row level security;
alter table workout_sets enable row level security;
alter table cardio_intervals enable row level security;
alter table session_feedback enable row level security;
alter table running_activities enable row level security;
alter table coach_conversations enable row level security;
alter table coach_messages enable row level security;
alter table coach_decisions enable row level security;
alter table fitness_goals enable row level security;
alter table goal_forecasts enable row level security;
alter table weekly_reviews enable row level security;
alter table integrations enable row level security;

-- Direct user_id ownership: using() and with check() both pin to auth.uid().
create policy "own profile" on profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own body weight" on body_weight_records for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own coaching prefs" on coaching_preferences for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own injuries" on injuries for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own rehab exercises" on rehabilitation_exercises for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own creatine checkins" on daily_creatine_checkins for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own programmes" on training_programmes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own workout sessions" on workout_sessions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own running activities" on running_activities for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own coach conversations" on coach_conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own coach decisions" on coach_decisions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own fitness goals" on fitness_goals for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own weekly reviews" on weekly_reviews for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own integrations" on integrations for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Child tables: ownership via the parent row.
create policy "own workout exercises" on workout_exercises for all
  using (exists (select 1 from workout_sessions s where s.id = session_id and s.user_id = auth.uid()))
  with check (exists (select 1 from workout_sessions s where s.id = session_id and s.user_id = auth.uid()));

create policy "own workout sets" on workout_sets for all
  using (exists (
    select 1 from workout_exercises we
    join workout_sessions s on s.id = we.session_id
    where we.id = workout_exercise_id and s.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from workout_exercises we
    join workout_sessions s on s.id = we.session_id
    where we.id = workout_exercise_id and s.user_id = auth.uid()
  ));

create policy "own cardio intervals" on cardio_intervals for all
  using (exists (
    select 1 from workout_exercises we
    join workout_sessions s on s.id = we.session_id
    where we.id = workout_exercise_id and s.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from workout_exercises we
    join workout_sessions s on s.id = we.session_id
    where we.id = workout_exercise_id and s.user_id = auth.uid()
  ));

create policy "own session feedback" on session_feedback for all
  using (exists (select 1 from workout_sessions s where s.id = session_id and s.user_id = auth.uid()))
  with check (exists (select 1 from workout_sessions s where s.id = session_id and s.user_id = auth.uid()));

create policy "own coach messages" on coach_messages for all
  using (exists (select 1 from coach_conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from coach_conversations c where c.id = conversation_id and c.user_id = auth.uid()));

create policy "own goal forecasts" on goal_forecasts for all
  using (exists (select 1 from fitness_goals g where g.id = goal_id and g.user_id = auth.uid()))
  with check (exists (select 1 from fitness_goals g where g.id = goal_id and g.user_id = auth.uid()));

-- Global catalogs: public read, writes restricted to service_role (RLS stays off; this
-- is an ordinary GRANT, not a policy).
revoke insert, update, delete on exercises from authenticated;
revoke insert, update, delete on equipment from authenticated;
grant select on exercises to authenticated, anon;
grant select on equipment to authenticated, anon;

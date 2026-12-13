// Reusable historical-workout importer. Run locally (never deployed) with:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... SEED_USER_EMAIL=you@example.com \
//     npx tsx supabase/seed/import_history.ts [path/to/fixture.json]
//
// Idempotent via workout_sessions.import_ref — safe to re-run. Never invents a missing
// weight, rep count or date: a `null` in the fixture is written as SQL NULL.
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'

interface FixtureSet {
  weight_kg: number | null
  reps: number | null
  is_warmup: boolean
}

interface FixtureExercise {
  name: string
  weight_type: 'per_dumbbell' | 'total_barbell' | 'bodyweight' | 'machine_stack' | 'none'
  movement_pattern: string
  sets: FixtureSet[]
}

interface FixtureSession {
  import_ref: string
  session_type: 'upper' | 'lower' | 'cardio' | 'run' | 'custom'
  date: string | null
  exercises: FixtureExercise[]
}

interface Fixture {
  sessions: FixtureSession[]
  rehabilitation_exercises: { name: string; cue_notes: string | null }[]
  injury?: { name: string; status: string; notes: string | null }
}

async function main() {
  const url = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const userEmail = process.env.SEED_USER_EMAIL
  const fixturePath = process.argv[2] ?? 'supabase/seed/fixtures/historical_seed.json'

  if (!url || !serviceRoleKey || !userEmail) {
    throw new Error('SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SEED_USER_EMAIL must all be set')
  }

  const admin = createClient(url, serviceRoleKey)
  const fixture: Fixture = JSON.parse(readFileSync(fixturePath, 'utf8'))

  const { data: users, error: userError } = await admin.auth.admin.listUsers()
  if (userError) throw userError
  const user = users.users.find((u) => u.email === userEmail)
  if (!user) throw new Error(`No user found with email ${userEmail} — sign up in the app first`)

  if (fixture.injury) {
    const { error } = await admin
      .from('injuries')
      .upsert(
        { user_id: user.id, name: fixture.injury.name, status: fixture.injury.status, notes: fixture.injury.notes },
        { onConflict: 'user_id,name' },
      )
    if (error && error.code !== '42P10') console.warn('injury upsert skipped:', error.message)
  }

  for (const rehab of fixture.rehabilitation_exercises) {
    const { error } = await admin
      .from('rehabilitation_exercises')
      .insert({ user_id: user.id, name: rehab.name, cue_notes: rehab.cue_notes })
    if (error && !error.message.includes('duplicate')) console.warn(`rehab exercise "${rehab.name}":`, error.message)
  }

  for (const session of fixture.sessions) {
    const { data: existing } = await admin
      .from('workout_sessions')
      .select('id')
      .eq('import_ref', session.import_ref)
      .maybeSingle()

    if (existing) {
      console.log(`skip (already imported): ${session.import_ref}`)
      continue
    }

    const { data: insertedSession, error: sessionError } = await admin
      .from('workout_sessions')
      .insert({
        user_id: user.id,
        session_type: session.session_type,
        status: 'completed',
        prescribed_by: 'manual',
        import_ref: session.import_ref,
        started_at: session.date,
        completed_at: session.date,
      })
      .select('id')
      .single()
    if (sessionError) throw sessionError

    let orderIndex = 0
    for (const exercise of session.exercises) {
      const exerciseId = await findOrCreateExercise(admin, exercise)

      const { data: insertedExercise, error: exerciseError } = await admin
        .from('workout_exercises')
        .insert({
          session_id: insertedSession.id,
          exercise_id: exerciseId,
          order_index: orderIndex++,
        })
        .select('id')
        .single()
      if (exerciseError) throw exerciseError

      const setRows = exercise.sets.map((set, i) => ({
        workout_exercise_id: insertedExercise.id,
        set_number: i + 1,
        is_warmup: set.is_warmup,
        prescribed_weight_kg: set.weight_kg,
        prescribed_reps: set.reps,
        actual_weight_kg: set.weight_kg,
        actual_reps: set.reps,
        status: 'completed' as const,
      }))
      const { error: setsError } = await admin.from('workout_sets').insert(setRows)
      if (setsError) throw setsError
    }

    console.log(`imported: ${session.import_ref} (${session.exercises.length} exercises)`)
  }
}

async function findOrCreateExercise(
  admin: ReturnType<typeof createClient>,
  exercise: FixtureExercise,
): Promise<string> {
  const { data: existing } = await admin
    .from('exercises')
    .select('id')
    .eq('name', exercise.name)
    .eq('weight_type', exercise.weight_type)
    .maybeSingle()
  if (existing) return existing.id as string

  const { data: created, error } = await admin
    .from('exercises')
    .insert({
      name: exercise.name,
      weight_type: exercise.weight_type,
      movement_pattern: exercise.movement_pattern,
    })
    .select('id')
    .single()
  if (error) throw error
  return created.id as string
}

main()
  .then(() => console.log('done'))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })

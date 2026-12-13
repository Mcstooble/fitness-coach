import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { NumericStepper } from '@/components/ui/NumericStepper'
import { Sheet } from '@/components/ui/Sheet'
import { inputClass } from '@/components/ui/inputClass'
import { clsx } from '@/lib/clsx'
import { SessionSummary } from './SessionSummary'
import type { DraftSession, Difficulty, WorkoutExercise } from './types'

interface LocationState {
  draft: DraftSession
}

const difficultyOptions: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'hard', label: 'Hard' },
  { value: 'maximum', label: 'Maximum' },
]

export function StageFocus() {
  const navigate = useNavigate()
  const location = useLocation()
  const { sessionId } = useParams()
  const state = location.state as LocationState | null

  const [exercises, setExercises] = useState<WorkoutExercise[]>(() => state?.draft.exercises ?? [])
  const [startedAt] = useState(() => Date.now())
  const [showAdjust, setShowAdjust] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [adjustRequest, setAdjustRequest] = useState('')
  const [adjustNote, setAdjustNote] = useState<string | null>(null)
  const [restUntil, setRestUntil] = useState<number | null>(null)

  const currentGroup = useMemo(() => findCurrentGroup(exercises), [exercises])
  const allComplete = currentGroup === null

  if (!state) {
    navigate('/train', { replace: true })
    return null
  }

  if (allComplete) {
    return (
      <SessionSummary
        exercises={exercises}
        startedAt={startedAt}
        onDone={() => navigate('/', { replace: true })}
      />
    )
  }

  function completeSet(exerciseId: string, setNumber: number, difficulty: Difficulty) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exerciseId
          ? ex
          : {
              ...ex,
              sets: ex.sets.map((s) =>
                // Never touches a set once it's completed — only ever matches status: 'pending'.
                s.setNumber === setNumber && s.status === 'pending'
                  ? { ...s, status: 'completed', difficulty }
                  : s,
              ),
            },
      ),
    )
    const exercise = exercises.find((e) => e.id === exerciseId)
    if (exercise && exercise.restSeconds > 0) {
      setRestUntil(Date.now() + exercise.restSeconds * 1000)
    }
  }

  function updateActual(exerciseId: string, setNumber: number, field: 'actualWeightKg' | 'actualReps', value: number) {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id !== exerciseId
          ? ex
          : { ...ex, sets: ex.sets.map((s) => (s.setNumber === setNumber ? { ...s, [field]: value } : s)) },
      ),
    )
  }

  function handleAdjustSubmit() {
    if (!adjustRequest.trim()) return
    // adjust_remaining_workout (build step 11) will apply real changes to pending sets only.
    // Until then, acknowledge rather than silently fabricate an adjustment.
    setAdjustNote(`Noted: "${adjustRequest}". Live adjustment isn't connected yet.`)
    setAdjustRequest('')
  }

  return (
    <div className="flex h-dvh flex-col bg-bg">
      <header className="flex items-center justify-between p-4">
        <button
          type="button"
          onClick={() => setShowExitConfirm(true)}
          className="text-sm text-text-secondary"
        >
          Exit
        </button>
        <span className="text-xs text-text-secondary">Session {sessionId?.slice(0, 8)}</span>
        <button type="button" onClick={() => setShowAdjust(true)} className="text-sm text-text-secondary">
          Adjust
        </button>
      </header>

      {restUntil && restUntil > Date.now() ? (
        <RestTimer until={restUntil} onDone={() => setRestUntil(null)} onSkip={() => setRestUntil(null)} />
      ) : (
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-8">
          {currentGroup.map((exercise) => (
            <ExercisePanel
              key={exercise.id}
              exercise={exercise}
              onUpdateActual={updateActual}
              onCompleteSet={completeSet}
            />
          ))}
        </div>
      )}

      <Sheet open={showAdjust} onClose={() => setShowAdjust(false)} title="Adjust workout">
        <textarea
          value={adjustRequest}
          onChange={(e) => setAdjustRequest(e.target.value)}
          placeholder='e.g. "squat rack is occupied" or "reduce intensity, hip is tight"'
          rows={3}
          className={clsx('w-full resize-none p-3 text-sm', inputClass)}
        />
        <Button variant="secondary" className="mt-3" onClick={handleAdjustSubmit}>
          Send
        </Button>
        {adjustNote && <p className="mt-2 text-sm text-text-secondary">{adjustNote}</p>}
      </Sheet>

      <Sheet open={showExitConfirm} onClose={() => setShowExitConfirm(false)} title="Exit session?">
        <p className="text-sm text-text-secondary">
          Completed sets are already saved. You can resume this session later from Home.
        </p>
        <div className="mt-4 flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowExitConfirm(false)}>
            Keep going
          </Button>
          <Button variant="danger" className="flex-1" onClick={() => navigate('/', { replace: true })}>
            Exit
          </Button>
        </div>
      </Sheet>
    </div>
  )
}

function findCurrentGroup(exercises: WorkoutExercise[]): WorkoutExercise[] | null {
  const pending = exercises.find((ex) => ex.sets.some((s) => s.status === 'pending'))
  if (!pending) return null
  if (pending.supersetGroup === null) return [pending]
  return exercises.filter((ex) => ex.supersetGroup === pending.supersetGroup)
}

function ExercisePanel({
  exercise,
  onUpdateActual,
  onCompleteSet,
}: {
  exercise: WorkoutExercise
  onUpdateActual: (exerciseId: string, setNumber: number, field: 'actualWeightKg' | 'actualReps', value: number) => void
  onCompleteSet: (exerciseId: string, setNumber: number, difficulty: Difficulty) => void
}) {
  const currentSet = exercise.sets.find((s) => s.status === 'pending')
  const [difficulty, setDifficulty] = useState<Difficulty>('comfortable')

  if (!currentSet) {
    return (
      <div className="rounded-md border border-border-strong bg-bg-secondary p-4 text-center text-text-secondary">
        {exercise.name} — complete
      </div>
    )
  }

  const completedCount = exercise.sets.filter((s) => s.status === 'completed').length

  return (
    <div className="rounded-md border border-border-strong bg-bg-secondary p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xl font-semibold">{exercise.name}</h2>
        <span className="font-mono text-sm text-text-secondary">
          Set {completedCount + 1} / {exercise.sets.length}
        </span>
      </div>
      {exercise.previousBest && (
        <p className="mt-1 text-xs text-text-secondary">Previous: {exercise.previousBest}</p>
      )}

      <div className="mt-5 flex justify-center gap-6">
        {exercise.weightType !== 'none' && (
          <NumericStepper
            label="Weight"
            unit="kg"
            step={2.5}
            value={currentSet.actualWeightKg ?? 0}
            onChange={(v) => onUpdateActual(exercise.id, currentSet.setNumber, 'actualWeightKg', v)}
          />
        )}
        <NumericStepper
          label="Reps"
          value={currentSet.actualReps ?? 0}
          onChange={(v) => onUpdateActual(exercise.id, currentSet.setNumber, 'actualReps', v)}
        />
      </div>

      <p className="mt-4 text-center text-xs tracking-wide text-text-secondary uppercase">Difficulty</p>
      <div className="mt-2 flex justify-center gap-2">
        {difficultyOptions.map((opt) => (
          <Chip
            key={opt.value}
            active={difficulty === opt.value}
            tone={opt.value === 'maximum' ? 'secondary' : 'accent'}
            onClick={() => setDifficulty(opt.value)}
          >
            {opt.label}
          </Chip>
        ))}
      </div>

      <Button className="mt-5" onClick={() => onCompleteSet(exercise.id, currentSet.setNumber, difficulty)}>
        Complete Set
      </Button>
    </div>
  )
}

function RestTimer({ until, onDone, onSkip }: { until: number; onDone: () => void; onSkip: () => void }) {
  const [remaining, setRemaining] = useState(Math.ceil((until - Date.now()) / 1000))

  useEffect(() => {
    const interval = setInterval(() => {
      const next = Math.ceil((until - Date.now()) / 1000)
      setRemaining(next)
      if (next <= 0) {
        clearInterval(interval)
        onDone()
      }
    }, 1000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [until])

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6">
      <p className="text-sm tracking-wide text-text-secondary uppercase">Rest</p>
      <p className="font-mono text-metric-lg text-accent">{Math.max(0, remaining)}s</p>
      <Button variant="secondary" onClick={onSkip} className="w-40">
        Skip rest
      </Button>
    </div>
  )
}

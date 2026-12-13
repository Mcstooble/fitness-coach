import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { inputClass } from '@/components/ui/inputClass'
import { clsx } from '@/lib/clsx'
import type { DraftSession, SessionCheckin } from './types'

interface LocationState {
  draft: DraftSession
  checkin: SessionCheckin
  custom: string
}

export function StagePreview() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null
  const [adjustment, setAdjustment] = useState('')
  const [note, setNote] = useState<string | null>(null)

  if (!state) {
    navigate('/train', { replace: true })
    return null
  }

  const { draft } = state

  function handleAdjust() {
    if (!adjustment.trim()) return
    // Until adjust via generate_workout (build step 10) is wired up, acknowledge the
    // request without silently fabricating a change to the plan.
    setNote(
      `Noted: "${adjustment}". Live AI adjustment isn't connected yet — this will revise the plan once generate_workout is wired up.`,
    )
    setAdjustment('')
  }

  function handleStart() {
    const sessionId = crypto.randomUUID()
    navigate(`/train/session/${sessionId}`, { state: { draft } })
  }

  return (
    <div className="flex flex-col gap-6 p-4 pb-24">
      <header>
        <div className="flex items-baseline justify-between">
          <h1 className="font-display text-2xl font-semibold capitalize">{draft.sessionType} session</h1>
          <span className="font-mono text-sm text-text-secondary">~{draft.estimatedDurationMin} min</span>
        </div>
        <p className="mt-2 text-sm text-text-secondary">{draft.coachingNote}</p>
      </header>

      <div className="flex flex-col gap-3">
        {draft.exercises.map((ex) => (
          <Card key={ex.id}>
            <div className="flex items-center justify-between">
              <p className="font-display font-semibold">{ex.name}</p>
              {ex.supersetGroup !== null && (
                <span className="rounded-sm border border-border-strong px-2 py-0.5 text-xs text-text-secondary">
                  Superset {ex.supersetGroup}
                </span>
              )}
            </div>
            {ex.previousBest && <p className="mt-1 text-xs text-text-secondary">Previous: {ex.previousBest}</p>}
            <p className="mt-2 font-mono text-sm text-text-primary">
              {ex.sets.length} × {ex.sets[0]?.prescribedReps ?? '—'} reps
              {ex.weightType !== 'none' && ` @ ${ex.sets[0]?.prescribedWeightKg}kg`}
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <p className="mb-3 text-xs font-medium tracking-wide text-text-secondary uppercase">Adjust this workout</p>
        <textarea
          value={adjustment}
          onChange={(e) => setAdjustment(e.target.value)}
          placeholder='e.g. "I only have 35 minutes" or "my hip is tight today"'
          rows={2}
          className={clsx('w-full resize-none p-3 text-sm', inputClass)}
        />
        <Button variant="secondary" className="mt-2" onClick={handleAdjust}>
          Submit adjustment
        </Button>
        {note && <p className="mt-2 text-sm text-text-secondary">{note}</p>}
      </Card>

      <Button onClick={handleStart}>Start Session</Button>
    </div>
  )
}

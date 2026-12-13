import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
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
    <div className="flex flex-col gap-4 p-4 pb-24">
      <h1 className="font-display text-2xl font-semibold capitalize">{draft.sessionType} session</h1>
      <p className="text-sm text-text-secondary">~{draft.estimatedDurationMin} min · {draft.coachingNote}</p>

      <div className="flex flex-col gap-3">
        {draft.exercises.map((ex) => (
          <Card key={ex.id}>
            <div className="flex items-center justify-between">
              <p className="font-display font-medium">{ex.name}</p>
              {ex.supersetGroup !== null && (
                <span className="rounded-sm bg-surface px-2 py-0.5 text-xs text-text-secondary">
                  Superset {ex.supersetGroup}
                </span>
              )}
            </div>
            {ex.previousBest && <p className="mt-1 text-xs text-text-secondary">Previous: {ex.previousBest}</p>}
            <p className="mt-2 font-mono text-sm text-text-secondary">
              {ex.sets.length} × {ex.sets[0]?.prescribedReps ?? '—'} reps
              {ex.weightType !== 'none' && ` @ ${ex.sets[0]?.prescribedWeightKg}kg`}
            </p>
          </Card>
        ))}
      </div>

      <Card>
        <p className="mb-2 text-sm text-text-secondary">Adjust this workout</p>
        <textarea
          value={adjustment}
          onChange={(e) => setAdjustment(e.target.value)}
          placeholder='e.g. "I only have 35 minutes" or "my hip is tight today"'
          rows={2}
          className="w-full resize-none rounded-md border border-border bg-surface p-3 text-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none"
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

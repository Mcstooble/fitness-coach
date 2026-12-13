import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { WorkoutExercise } from './types'

interface SessionSummaryProps {
  exercises: WorkoutExercise[]
  startedAt: number
  onDone: () => void
}

export function SessionSummary({ exercises, startedAt, onDone }: SessionSummaryProps) {
  const durationMin = Math.round((Date.now() - startedAt) / 60000)
  const completedSets = exercises.flatMap((ex) => ex.sets.filter((s) => s.status === 'completed'))
  const totalVolumeKg = completedSets.reduce((sum, s) => sum + (s.actualWeightKg ?? 0) * (s.actualReps ?? 0), 0)

  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <h1 className="font-display text-2xl font-semibold">Session complete</h1>

      <Card>
        <div className="grid grid-cols-2 gap-4">
          <Stat label="Duration" value={`${durationMin} min`} />
          <Stat label="Sets completed" value={String(completedSets.length)} />
          <Stat label="Exercises" value={String(exercises.length)} />
          <Stat label="Volume" value={`${Math.round(totalVolumeKg)} kg`} />
        </div>
      </Card>

      <Card>
        <p className="text-sm text-text-secondary">AI coaching assessment</p>
        <p className="mt-2 text-sm text-text-secondary">
          review_completed_session isn't wired up yet (build step 12) — once it is, this will summarize how the
          session went and update your next prescription.
        </p>
      </Card>

      <Button onClick={onDone}>Done</Button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-text-secondary uppercase">{label}</p>
      <p className="font-mono text-metric-md text-text-primary">{value}</p>
    </div>
  )
}

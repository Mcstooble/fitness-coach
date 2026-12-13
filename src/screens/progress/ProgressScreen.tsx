import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'

export function ProgressScreen() {
  return (
    <div className="flex flex-col gap-5 p-4 pb-24">
      <h1 className="font-display text-2xl font-semibold">Progress</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Chip active>Strength</Chip>
        <Chip>Running</Chip>
        <Chip>Conditioning</Chip>
        <Chip>Rehab</Chip>
        <Chip>Goals</Chip>
      </div>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Strength analytics</p>
        <p className="mt-3 text-sm text-text-secondary">
          Log a few sessions to see weight, rep and volume progression per exercise here.
        </p>
      </Card>
    </div>
  )
}

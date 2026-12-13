import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export function HomeScreen() {
  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <header>
        <p className="text-sm text-text-secondary">Welcome back</p>
        <h1 className="font-display text-2xl font-semibold">This week</h1>
      </header>

      <Card>
        <p className="text-sm text-text-secondary">Weekly consistency</p>
        <p className="mt-2 font-mono text-metric-md">0 / 3 gym · 0 / 2 runs</p>
      </Card>

      <Card>
        <p className="text-sm text-text-secondary">Have you taken your creatine today?</p>
        <div className="mt-3 flex gap-3">
          <Button variant="secondary" className="flex-1">
            No
          </Button>
          <Button className="flex-1">Yes</Button>
        </div>
      </Card>

      <Card>
        <p className="text-sm text-text-secondary">Recommended next session</p>
        <p className="mt-2 font-display text-lg">Upper body</p>
      </Card>

      <Link to="/train">
        <Button className="mt-2">Start Session</Button>
      </Link>

      <Card>
        <p className="text-sm text-text-secondary">Recent activity</p>
        <p className="mt-2 text-sm text-text-secondary">No workouts logged yet.</p>
      </Card>
    </div>
  )
}

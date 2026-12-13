import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export function HomeScreen() {
  return (
    <div className="flex flex-col gap-5 p-4 pb-24">
      <header>
        <p className="text-sm text-text-secondary">Welcome back</p>
        <h1 className="font-display text-2xl font-semibold">This week</h1>
      </header>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Weekly consistency</p>
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <p className="font-mono text-metric-md text-text-primary">
              0<span className="text-text-secondary">/3</span>
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">Gym sessions</p>
          </div>
          <div>
            <p className="font-mono text-metric-md text-text-primary">
              0<span className="text-text-secondary">/2</span>
            </p>
            <p className="mt-0.5 text-xs text-text-secondary">Runs</p>
          </div>
        </div>
      </Card>

      <Card>
        <p className="text-sm text-text-primary">Have you taken your creatine today?</p>
        <div className="mt-3 flex gap-3">
          <Button variant="secondary" className="flex-1">
            No
          </Button>
          <Button className="flex-1">Yes</Button>
        </div>
      </Card>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Recommended next session</p>
        <p className="mt-2 font-display text-xl font-semibold">Upper body</p>
      </Card>

      <Link to="/train">
        <Button>Start Session</Button>
      </Link>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Recent activity</p>
        <p className="mt-3 text-sm text-text-secondary">No workouts logged yet.</p>
      </Card>
    </div>
  )
}

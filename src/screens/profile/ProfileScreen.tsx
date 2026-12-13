import { supabase } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export function ProfileScreen() {
  return (
    <div className="flex flex-col gap-4 p-4 pb-24">
      <h1 className="font-display text-2xl font-semibold">Profile</h1>

      <Card>
        <p className="text-sm text-text-secondary">Personal information</p>
        <p className="mt-2 text-sm text-text-secondary">Age, weight, background — coming soon.</p>
      </Card>

      <Card>
        <p className="text-sm text-text-secondary">Strava connection</p>
        <p className="mt-2 text-sm text-text-secondary">Not connected.</p>
      </Card>

      <Card>
        <p className="text-sm text-text-secondary">Data export & account</p>
        <p className="mt-2 text-sm text-text-secondary">Export and deletion tools — coming soon.</p>
      </Card>

      <Button variant="danger" onClick={() => supabase.auth.signOut()}>
        Sign out
      </Button>
    </div>
  )
}

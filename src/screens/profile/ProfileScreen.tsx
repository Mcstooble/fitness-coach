import { supabase } from '@/lib/supabase/client'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export function ProfileScreen() {
  return (
    <div className="flex flex-col gap-5 p-4 pb-24">
      <h1 className="font-display text-2xl font-semibold">Profile</h1>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Personal information</p>
        <p className="mt-3 text-sm text-text-secondary">Age, weight, background — coming soon.</p>
      </Card>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Strava connection</p>
        <p className="mt-3 text-sm text-text-secondary">Not connected.</p>
      </Card>

      <Card>
        <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Data export &amp; account</p>
        <p className="mt-3 text-sm text-text-secondary">Export and deletion tools — coming soon.</p>
      </Card>

      <Button variant="danger" onClick={() => supabase.auth.signOut()}>
        Sign out
      </Button>
    </div>
  )
}

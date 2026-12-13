import { useLocation, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/lib/auth/AuthProvider'
import { BottomNav } from '@/components/ui/BottomNav'
import { LoginScreen } from '@/screens/auth/LoginScreen'
import { HomeScreen } from '@/screens/home/HomeScreen'
import { StageSelect } from '@/screens/train/StageSelect'
import { StagePreview } from '@/screens/train/StagePreview'
import { StageFocus } from '@/screens/train/StageFocus'
import { CoachScreen } from '@/screens/coach/CoachScreen'
import { ProgressScreen } from '@/screens/progress/ProgressScreen'
import { ProfileScreen } from '@/screens/profile/ProfileScreen'

export function AppRouter() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="flex min-h-dvh items-center justify-center text-text-secondary">Loading…</div>
  }

  // TEMPORARY: auth gate disabled for a quick visual preview — restore before any real use.
  if (!session && false) {
    return <LoginScreen />
  }

  // Stage C (active workout focus mode) hides the bottom nav per the brief —
  // no dashboards/timelines/distractions while a set is in progress.
  const hideNav = /^\/train\/session\//.test(location.pathname)

  return (
    <>
      <main className={hideNav ? '' : 'pb-16'}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/train" element={<StageSelect />} />
          <Route path="/train/preview" element={<StagePreview />} />
          <Route path="/train/session/:sessionId" element={<StageFocus />} />
          <Route path="/coach" element={<CoachScreen />} />
          <Route path="/progress" element={<ProgressScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideNav && <BottomNav />}
    </>
  )
}

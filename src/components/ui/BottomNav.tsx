import { NavLink } from 'react-router-dom'
import { clsx } from '@/lib/clsx'
import { CoachIcon, HomeIcon, ProfileIcon, ProgressIcon, TrainIcon } from './icons'

const items = [
  { to: '/', label: 'Home', Icon: HomeIcon },
  { to: '/train', label: 'Train', Icon: TrainIcon },
  { to: '/coach', label: 'Coach', Icon: CoachIcon },
  { to: '/progress', label: 'Progress', Icon: ProgressIcon },
  { to: '/profile', label: 'Profile', Icon: ProfileIcon },
]

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border-strong bg-bg-secondary pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-lg">
        {items.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex h-touch-lg w-full flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:-outline-offset-2',
                  isActive ? 'text-accent' : 'text-text-secondary hover:text-text-primary',
                )
              }
            >
              <Icon aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

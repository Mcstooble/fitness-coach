import { NavLink } from 'react-router-dom'
import { clsx } from '@/lib/clsx'

const items = [
  { to: '/', label: 'Home', icon: '⌂' },
  { to: '/train', label: 'Train', icon: '▲' },
  { to: '/coach', label: 'Coach', icon: '◆' },
  { to: '/progress', label: 'Progress', icon: '▦' },
  { to: '/profile', label: 'Profile', icon: '●' },
]

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg-secondary pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-lg">
        {items.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex h-touch-lg w-full flex-col items-center justify-center gap-1 text-xs font-medium',
                  isActive ? 'text-accent' : 'text-text-secondary',
                )
              }
            >
              <span aria-hidden className="text-lg leading-none">
                {item.icon}
              </span>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

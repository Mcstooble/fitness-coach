import type { ButtonHTMLAttributes } from 'react'
import { clsx } from '@/lib/clsx'

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  /** 'secondary' reserves the orange accent for a single deliberate purpose — intensity/
   *  emphasis states (e.g. "Maximum effort") — not general selection, which stays blue. */
  tone?: 'accent' | 'secondary'
}

export function Chip({ active, tone = 'accent', className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={clsx(
        'h-touch-sm rounded-md border px-4 text-sm font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        active && tone === 'accent' && 'border-accent bg-accent text-bg',
        active && tone === 'secondary' && 'border-accent-secondary bg-accent-secondary text-bg',
        !active && 'border-border-strong bg-surface text-text-primary hover:border-text-secondary',
        className,
      )}
      {...props}
    />
  )
}

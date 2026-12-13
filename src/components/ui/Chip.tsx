import type { ButtonHTMLAttributes } from 'react'
import { clsx } from '@/lib/clsx'

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
}

export function Chip({ active, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={clsx(
        'h-touch-sm rounded-md border px-4 text-sm font-medium transition-colors',
        active
          ? 'border-accent bg-accent text-bg'
          : 'border-border bg-surface text-text-primary hover:border-text-secondary',
        className,
      )}
      {...props}
    />
  )
}

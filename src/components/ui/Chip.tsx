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
        'h-touch-sm rounded-md border px-4 text-sm font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        active
          ? 'border-accent bg-accent text-bg'
          : 'border-border-strong bg-surface text-text-primary hover:border-text-secondary',
        className,
      )}
      {...props}
    />
  )
}

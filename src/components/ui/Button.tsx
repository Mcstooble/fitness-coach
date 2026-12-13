import type { ButtonHTMLAttributes } from 'react'
import { clsx } from '@/lib/clsx'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-bg hover:bg-accent-muted',
  secondary: 'bg-surface text-text-primary border border-border hover:border-text-secondary',
  ghost: 'bg-transparent text-text-primary hover:bg-surface',
  danger: 'bg-transparent text-error border border-error hover:bg-error/10',
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'h-touch-sm w-full rounded-md px-5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  )
}

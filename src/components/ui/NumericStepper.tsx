import { clsx } from '@/lib/clsx'

interface NumericStepperProps {
  label: string
  value: number
  step?: number
  unit?: string
  onChange: (next: number) => void
  className?: string
}

export function NumericStepper({ label, value, step = 1, unit, onChange, className }: NumericStepperProps) {
  return (
    <div className={clsx('flex flex-col items-center gap-2', className)}>
      <span className="text-xs tracking-wide text-text-secondary uppercase">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(Math.max(0, value - step))}
          className="flex h-touch-sm w-touch-sm items-center justify-center rounded-md border border-border-strong bg-surface text-xl text-text-primary transition-transform duration-150 hover:border-text-secondary active:scale-[0.94] active:bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          −
        </button>
        <div className="min-w-[4.5rem] text-center font-mono text-metric-md text-text-primary">
          {value}
          {unit && <span className="ml-1 text-base text-text-secondary">{unit}</span>}
        </div>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(value + step)}
          className="flex h-touch-sm w-touch-sm items-center justify-center rounded-md border border-border-strong bg-surface text-xl text-text-primary transition-transform duration-150 hover:border-text-secondary active:scale-[0.94] active:bg-bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          +
        </button>
      </div>
    </div>
  )
}

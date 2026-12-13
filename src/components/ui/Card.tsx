import type { HTMLAttributes } from 'react'
import { clsx } from '@/lib/clsx'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={clsx('rounded-md border border-border-strong bg-bg-secondary p-4', className)}
      {...props}
    />
  )
}

import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        neutral: 'border-status-neutral-border bg-status-neutral-bg text-status-neutral-fg',
        confirmed: 'border-status-confirmed-border bg-status-confirmed-bg text-status-confirmed-fg',
        pending: 'border-status-pending-border bg-status-pending-bg text-status-pending-fg',
        danger: 'border-status-danger-border bg-status-danger-bg text-status-danger-fg',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
)

export interface BadgeProps
  extends ComponentProps<'span'>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

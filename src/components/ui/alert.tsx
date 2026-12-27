import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

const alertVariants = cva(
  'relative flex w-full gap-3 rounded-lg border px-4 py-3 text-sm [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        neutral: 'border-status-neutral-border bg-status-neutral-bg text-foreground',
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

export interface AlertProps
  extends ComponentProps<'div'>,
    VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="alert-title"
      className={cn('font-medium leading-tight', className)}
      {...props}
    />
  )
}

export function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn('text-sm opacity-90', className)}
      {...props}
    />
  )
}

import { useTranslation } from 'react-i18next'

import { Badge, type BadgeProps } from '@/components/ui/badge'

const STATUS_VARIANT_MAP: Record<string, BadgeProps['variant']> = {
  CONFIRMED: 'confirmed',
  BOARDED: 'confirmed',
  SENT: 'confirmed',
  SCHEDULED: 'confirmed',
  PENDING: 'pending',
  BOARDING: 'pending',
  NEEDS_REFUND: 'pending',
  CANCELLED: 'danger',
  EXPIRED: 'danger',
  FAILED: 'danger',
  DEPARTED: 'neutral',
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation('common')
  const normalized = status.toUpperCase()
  const variant = STATUS_VARIANT_MAP[normalized] ?? 'neutral'
  const label = t(`status.${normalized}`, { defaultValue: status })

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  )
}

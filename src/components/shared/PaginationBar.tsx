import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

interface PaginationBarProps {
  offset: number
  limit: number
  itemCount: number
  onOffsetChange: (nextOffset: number) => void
}

export function PaginationBar({
  offset,
  limit,
  itemCount,
  onOffsetChange,
}: PaginationBarProps) {
  const { t } = useTranslation('common')
  const hasPrev = offset > 0
  const hasNext = itemCount >= limit

  if (!hasPrev && !hasNext) return null

  return (
    <div className="flex items-center justify-end gap-2 pt-2">
      <Button
        variant="outline"
        size="sm"
        disabled={!hasPrev}
        onClick={() => onOffsetChange(Math.max(0, offset - limit))}
      >
        <ChevronLeft />
        <span>{t('actions.previous')}</span>
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={!hasNext}
        onClick={() => onOffsetChange(offset + limit)}
      >
        <span>{t('actions.next')}</span>
        <ChevronRight />
      </Button>
    </div>
  )
}

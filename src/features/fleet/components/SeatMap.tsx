import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import type { SeatLayout } from '@/types/api'

interface SeatMapProps {
  seats: SeatLayout[]
  selectedSeat: string | null
  onSelect: (seatNumber: string) => void
  disabled?: boolean
}

function splitRowKey(seatNumber: string): { row: string; col: number } {
  const match = seatNumber.match(/^([A-Za-z]+)(\d+)$/)
  if (match) {
    return { row: match[1].toUpperCase(), col: Number(match[2]) }
  }
  const numMatch = seatNumber.match(/^(\d+)([A-Za-z]+)$/)
  if (numMatch) {
    return { row: numMatch[1].padStart(2, '0'), col: numMatch[2].toUpperCase().charCodeAt(0) }
  }
  return { row: 'ALL', col: 0 }
}

export function SeatMap({ seats, selectedSeat, onSelect, disabled }: SeatMapProps) {
  const { t } = useTranslation('passenger')

  const rows = useMemo(() => {
    const grouped = new Map<string, SeatLayout[]>()
    for (const seat of seats) {
      const { row } = splitRowKey(seat.seat_number)
      const list = grouped.get(row) ?? []
      list.push(seat)
      grouped.set(row, list)
    }
    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([rowKey, rowSeats]) => ({
        rowKey,
        seats: [...rowSeats].sort((a, b) => {
          const ka = splitRowKey(a.seat_number)
          const kb = splitRowKey(b.seat_number)
          return ka.col !== kb.col
            ? ka.col - kb.col
            : a.seat_number.localeCompare(b.seat_number)
        }),
      }))
  }, [seats])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-sm border border-input bg-card" />
          {t('seatLegendWindow')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-sm border border-dashed border-input bg-muted/60" />
          {t('seatLegendAisle')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-sm bg-primary" />
          {t('seatLegendSelected')}
        </span>
      </div>

      <div className="rounded-lg border border-border bg-muted/40 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between border-b border-dashed border-border pb-2.5 text-xs font-medium text-muted-foreground">
          <span>{t('frontOfBus')}</span>
          <span className="font-mono uppercase">{seats.length}</span>
        </div>

        <div className="space-y-2.5">
          {rows.map(({ rowKey, seats: rowSeats }) => {
            const hasMiddleAisle = rowSeats.length === 4
            return (
              <div
                key={rowKey}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {rowSeats.map((seat, idx) => {
                  const active = selectedSeat === seat.seat_number
                  return (
                    <div key={seat.id} className="flex items-center">
                      {hasMiddleAisle && idx === 2 ? (
                        <div className="w-6 shrink-0 sm:w-8" aria-hidden="true" />
                      ) : null}
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onSelect(seat.seat_number)}
                        aria-pressed={active}
                        aria-label={`${t('seat')} ${seat.seat_number}`}
                        className={cn(
                          'flex h-10 min-w-12 cursor-pointer items-center justify-center rounded-md border px-2 font-mono text-xs font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : seat.is_aisle
                              ? 'border-dashed border-input bg-muted/70 text-foreground hover:border-primary/60'
                              : 'border-input bg-card text-foreground hover:border-primary/60',
                        )}
                      >
                        {seat.seat_number}
                      </button>
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

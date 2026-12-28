import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Ticket } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { bookingsApi, bookingsKeys } from '@/features/bookings/bookings-api'
import { CancelBookingDialog } from '@/features/bookings/components/CancelBookingDialog'
import { useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'
import { formatCurrency, formatDate, formatTime, shortId } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'
import type { Booking } from '@/types/api'

const PAGE_SIZE = 10

function isCancellable(status: string): boolean {
  const s = status.toUpperCase()
  return s === 'PENDING' || s === 'CONFIRMED'
}

export function MyBookingsPage() {
  const { t, i18n } = useTranslation(['passenger', 'common', 'errors'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const [offset, setOffset] = useState(0)
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null)

  const bookingsQuery = useQuery({
    queryKey: bookingsKeys.mine(PAGE_SIZE, offset),
    queryFn: () => bookingsApi.listMine(PAGE_SIZE, offset),
  })

  const { scheduleMap } = useFleetCatalog(100)
  const bookings = bookingsQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('passenger:myTicketsTitle')}
        description={t('passenger:myTicketsSubtitle')}
      />

      {bookingsQuery.isError ? (
        <Alert variant="danger" className="items-center justify-between">
          <AlertDescription>{getApiErrorMessage(bookingsQuery.error, t)}</AlertDescription>
          <Button variant="outline" size="sm" onClick={() => void bookingsQuery.refetch()}>
            {t('common:actions.retry')}
          </Button>
        </Alert>
      ) : null}

      {bookingsQuery.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      ) : null}

      {!bookingsQuery.isLoading && !bookingsQuery.isError && bookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="size-7" />}
          title={t('passenger:noBookingsTitle')}
          description={t('passenger:noBookingsDescription')}
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/">{t('passenger:browseTrips')}</Link>
            </Button>
          }
        />
      ) : null}

      {!bookingsQuery.isLoading && !bookingsQuery.isError && bookings.length > 0 ? (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const sched = scheduleMap.get(booking.schedule_id)
            return (
              <Card key={booking.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={booking.status} />
                      <span className="font-mono text-xs text-muted-foreground">
                        #{shortId(booking.id)}
                      </span>
                    </div>

                    <p className="text-base font-semibold text-foreground">
                      {sched?.route
                        ? `${sched.route.origin} → ${sched.route.destination}`
                        : `${t('passenger:bookingRef')} ${shortId(booking.id)}`}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {sched ? (
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          {formatDate(sched.departure_time, lang)} ·{' '}
                          {formatTime(sched.departure_time)}
                          <ArrowRight className="size-3" />
                          {formatTime(sched.arrival_time)}
                        </span>
                      ) : (
                        <span className="tabular-nums">
                          {formatDate(booking.created_at, lang)}
                        </span>
                      )}
                      <span>
                        {t('passenger:seat')}:{' '}
                        <strong className="font-mono font-medium text-foreground">
                          {booking.seat_number}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 sm:flex-nowrap sm:border-t-0 sm:pt-0">
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {formatCurrency(booking.price, lang)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/bookings/${booking.id}/ticket`}>
                          {t('passenger:viewTicket')}
                        </Link>
                      </Button>
                      {isCancellable(booking.status) ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-status-danger-bg hover:text-destructive"
                          onClick={() => setCancelTarget(booking)}
                        >
                          {t('passenger:cancelBooking')}
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}

          <PaginationBar
            offset={offset}
            limit={PAGE_SIZE}
            itemCount={bookings.length}
            onOffsetChange={setOffset}
          />
        </div>
      ) : null}

      <CancelBookingDialog
        booking={cancelTarget}
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null)
        }}
      />
    </div>
  )
}

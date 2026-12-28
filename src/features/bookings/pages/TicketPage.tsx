import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Printer, Ticket } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { bookingsApi, bookingsKeys } from '@/features/bookings/bookings-api'
import { CancelBookingDialog } from '@/features/bookings/components/CancelBookingDialog'
import { useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { formatCurrency, formatDate, formatTime, shortId } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

export function TicketPage() {
  const { id } = useParams<{ id: string }>()
  const { t, i18n } = useTranslation(['passenger', 'common'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const [cancelOpen, setCancelOpen] = useState(false)

  const bookingsQuery = useQuery({
    queryKey: bookingsKeys.mine(100, 0),
    queryFn: () => bookingsApi.listMine(100, 0),
  })

  const { scheduleMap } = useFleetCatalog(100)
  const booking = bookingsQuery.data?.find((b) => b.id === id)
  const sched = booking ? scheduleMap.get(booking.schedule_id) : undefined

  if (bookingsQuery.isLoading) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/bookings">
            <ArrowLeft />
            <span>{t('passenger:myTicketsTitle')}</span>
          </Link>
        </Button>
        <EmptyState
          icon={<Ticket className="size-7" />}
          title={t('passenger:ticketNotFoundTitle')}
          description={t('passenger:ticketNotFoundDescription')}
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/bookings">{t('passenger:myTicketsTitle')}</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const canCancel =
    booking.status.toUpperCase() === 'PENDING' ||
    booking.status.toUpperCase() === 'CONFIRMED'

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to="/bookings">
            <ArrowLeft />
            <span>{t('passenger:myTicketsTitle')}</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer />
            <span>{t('common:actions.print')}</span>
          </Button>
          {canCancel ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-status-danger-bg hover:text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              {t('passenger:cancelBooking')}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Signature Wayfare perforated ticket */}
      <Card className="overflow-hidden print:shadow-none">
        <div className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="inline-block size-2 rounded-full bg-primary" />
                <span>Wayfare · {t('passenger:ticketTitle')}</span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                {sched?.route
                  ? `${sched.route.origin} → ${sched.route.destination}`
                  : t('passenger:ticketTitle')}
              </h1>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          {sched ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1.5 text-lg font-semibold text-foreground tabular-nums">
                {formatTime(sched.departure_time)}
                <ArrowRight className="size-4 text-muted-foreground" />
                {formatTime(sched.arrival_time)}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {formatDate(sched.departure_time, lang)}
              </span>
            </div>
          ) : null}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-border pt-4 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">{t('passenger:seat')}</dt>
              <dd className="mt-0.5 font-mono text-base font-semibold text-foreground tabular-nums">
                {booking.seat_number}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t('passenger:price')}</dt>
              <dd className="mt-0.5 text-base font-semibold text-foreground tabular-nums">
                {formatCurrency(booking.price, lang)}
              </dd>
            </div>
            {sched?.bus ? (
              <>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('passenger:operator')}
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {sched.bus.operator_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {t('passenger:plateNumber')}
                  </dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground">
                    {sched.bus.plate_number}
                  </dd>
                </div>
              </>
            ) : null}
            <div>
              <dt className="text-xs text-muted-foreground">
                {t('passenger:bookingRef')}
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-foreground">
                {shortId(booking.id)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t('passenger:bookedOn')}</dt>
              <dd className="mt-0.5 text-xs text-foreground tabular-nums">
                {formatDate(booking.created_at, lang)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Perforated tear divider */}
        <div className="relative flex items-center">
          <div className="size-4 -translate-x-2 rounded-full border border-border bg-background" />
          <div className="w-full border-t border-dashed border-border" />
          <div className="size-4 translate-x-2 rounded-full border border-border bg-background" />
        </div>

        <div className="flex flex-col items-center gap-3 bg-muted/30 px-6 py-7 text-center">
          <div className="rounded-lg border border-border bg-card p-3">
            <QRCodeSVG
              value={booking.id}
              size={168}
              level="M"
              includeMargin={false}
            />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-foreground">
              {t('passenger:ticketScanHint')}
            </p>
            <p className="font-mono text-xs text-muted-foreground">{booking.id}</p>
          </div>
        </div>
      </Card>

      <CancelBookingDialog
        booking={booking}
        open={cancelOpen}
        onOpenChange={setCancelOpen}
      />
    </div>
  )
}

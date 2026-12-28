import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BusFront,
  Clock,
  Timer,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/useAuth'
import { bookingsApi, bookingsKeys } from '@/features/bookings/bookings-api'
import { StripeCheckout } from '@/features/bookings/components/StripeCheckout'
import { SeatMap } from '@/features/fleet/components/SeatMap'
import { fleetApi } from '@/features/fleet/fleet-api'
import { fleetKeys, useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { ApiError } from '@/lib/api'
import { getApiErrorMessage } from '@/lib/errors'
import {
  formatCurrency,
  formatDate,
  formatDuration,
  formatTime,
  shortId,
} from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'
import type { Booking } from '@/types/api'

const HOLD_DURATION_MS = 10 * 60 * 1000

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function ScheduleDetailPage() {
  const { scheduleId } = useParams<{ scheduleId: string }>()
  const { t, i18n } = useTranslation(['passenger', 'common', 'errors'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()

  const { scheduleMap, isLoading: catalogLoading } = useFleetCatalog(100)
  const schedule = scheduleId ? scheduleMap.get(scheduleId) : undefined

  const seatsQuery = useQuery({
    queryKey: fleetKeys.seats(schedule?.bus_id ?? ''),
    queryFn: () => fleetApi.listBusSeats(schedule!.bus_id),
    enabled: Boolean(schedule?.bus_id),
  })

  const [selectedSeat, setSelectedSeat] = useState<string>('')
  const [bookingError, setBookingError] = useState<string | null>(null)
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null)
  const [holdDeadline, setHoldDeadline] = useState<number | null>(null)
  const [remainingMs, setRemainingMs] = useState<number>(HOLD_DURATION_MS)

  useEffect(() => {
    if (!holdDeadline) return
    const timer = window.setInterval(() => {
      setRemainingMs(Math.max(0, holdDeadline - Date.now()))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [holdDeadline])

  const reserveMutation = useMutation({
    mutationFn: () =>
      bookingsApi.initiate({
        schedule_id: schedule!.id,
        seat_number: selectedSeat.trim().toUpperCase(),
        price: schedule!.price,
      }),
    onSuccess: (booking) => {
      setBookingError(null)
      setActiveBooking(booking)
      setHoldDeadline(Date.now() + HOLD_DURATION_MS)
      setRemainingMs(HOLD_DURATION_MS)
      void queryClient.invalidateQueries({ queryKey: bookingsKeys.all })
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        setBookingError(t('passenger:seatTakenError'))
      } else {
        setBookingError(getApiErrorMessage(err, t))
      }
    },
  })

  const handleReserve = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } })
      return
    }
    if (!selectedSeat.trim() || !schedule) return
    setBookingError(null)
    reserveMutation.mutate()
  }

  if (catalogLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <div className="grid gap-6 md:grid-cols-[1fr_320px]">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-60 rounded-lg" />
        </div>
      </div>
    )
  }

  if (!schedule) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/">
            <ArrowLeft />
            <span>{t('passenger:backToTrips')}</span>
          </Link>
        </Button>
        <EmptyState
          title={t('passenger:scheduleNotFoundTitle')}
          description={t('passenger:scheduleNotFoundDescription')}
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/">{t('passenger:browseTrips')}</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const seats = seatsQuery.data ?? []
  const duration = schedule.route?.estimated_duration_mins
    ? formatDuration(schedule.route.estimated_duration_mins, lang)
    : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to="/">
            <ArrowLeft />
            <span>{t('passenger:backToTrips')}</span>
          </Link>
        </Button>
        <StatusBadge status={schedule.status} />
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {schedule.route
                ? `${schedule.route.origin} → ${schedule.route.destination}`
                : t('passenger:tripDetailsTitle')}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                {formatTime(schedule.departure_time)}
                <ArrowRight className="size-3.5 text-muted-foreground" />
                {formatTime(schedule.arrival_time)}
              </span>
              <span className="tabular-nums">
                {formatDate(schedule.departure_time, lang)}
              </span>
              {duration ? (
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="size-3.5" />
                  {duration}
                </span>
              ) : null}
            </div>
            {schedule.bus ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <BusFront className="size-3.5" />
                <span>{schedule.bus.operator_name}</span>
                <span className="font-mono">{schedule.bus.plate_number}</span>
              </div>
            ) : null}
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-muted-foreground">{t('passenger:price')}</p>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {formatCurrency(schedule.price, lang)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-[1fr_340px] md:items-start">
        <Card>
          <CardHeader>
            <CardTitle>{t('passenger:seatMapTitle')}</CardTitle>
            <CardDescription>{t('passenger:seatMapSubtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            {seatsQuery.isLoading ? (
              <Skeleton className="h-56 w-full rounded-lg" />
            ) : seats.length > 0 ? (
              <SeatMap
                seats={seats}
                selectedSeat={selectedSeat || null}
                onSelect={setSelectedSeat}
                disabled={Boolean(activeBooking) || reserveMutation.isPending}
              />
            ) : (
              <div className="space-y-3 rounded-lg border border-dashed border-border bg-muted/40 p-5">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {t('passenger:noSeatLayoutTitle')}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('passenger:noSeatLayoutDescription')}
                  </p>
                </div>
                <div className="max-w-36 space-y-1.5">
                  <Label htmlFor="manual-seat">{t('passenger:manualSeatLabel')}</Label>
                  <Input
                    id="manual-seat"
                    value={selectedSeat}
                    onChange={(e) => setSelectedSeat(e.target.value.toUpperCase())}
                    placeholder={t('passenger:manualSeatPlaceholder')}
                    disabled={Boolean(activeBooking) || reserveMutation.isPending}
                    className="font-mono uppercase"
                    maxLength={6}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              {activeBooking
                ? t('passenger:stripePayTitle')
                : t('passenger:summaryTitle')}
            </CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="space-y-4 pt-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t('passenger:seat')}</span>
                <span className="font-mono font-medium text-foreground tabular-nums">
                  {activeBooking?.seat_number || selectedSeat || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t('passenger:price')}</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(activeBooking?.price ?? schedule.price, lang)}
                </span>
              </div>
              {activeBooking ? (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {t('passenger:bookingRef')}
                  </span>
                  <span className="font-mono text-xs text-foreground">
                    {shortId(activeBooking.id)}
                  </span>
                </div>
              ) : null}
            </div>

            {bookingError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{bookingError}</AlertDescription>
              </Alert>
            ) : null}

            {!activeBooking ? (
              <div className="space-y-2.5 pt-1">
                {!selectedSeat.trim() ? (
                  <p className="text-xs text-muted-foreground">
                    {t('passenger:noSeatSelected')}
                  </p>
                ) : null}
                <Button
                  className="w-full"
                  disabled={
                    (isAuthenticated && !selectedSeat.trim()) ||
                    reserveMutation.isPending
                  }
                  onClick={handleReserve}
                >
                  {!isAuthenticated
                    ? t('passenger:signInToBook')
                    : reserveMutation.isPending
                      ? t('passenger:reserving')
                      : t('passenger:reserveSeat')}
                </Button>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                <Alert variant={remainingMs > 0 ? 'pending' : 'danger'}>
                  <Timer />
                  <div className="space-y-0.5">
                    <AlertTitle>{t('passenger:holdBannerTitle')}</AlertTitle>
                    <AlertDescription className="tabular-nums">
                      {remainingMs > 0
                        ? t('passenger:holdTimeRemaining', {
                            time: formatCountdown(remainingMs),
                          })
                        : t('passenger:holdExpired')}
                    </AlertDescription>
                  </div>
                </Alert>

                <StripeCheckout
                  clientSecret={activeBooking.client_secret}
                  amount={activeBooking.price}
                  bookingId={activeBooking.id}
                  lang={lang}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

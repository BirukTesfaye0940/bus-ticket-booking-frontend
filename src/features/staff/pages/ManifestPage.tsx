import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Check, RefreshCw, Search, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { staffApi, staffKeys } from '@/features/staff/staff-api'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate, formatTime, shortId } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

export function ManifestPage() {
  const { scheduleId } = useParams<{ scheduleId: string }>()
  const { t, i18n } = useTranslation(['staff', 'common', 'errors'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [boardingId, setBoardingId] = useState<string | null>(null)

  const { scheduleMap } = useFleetCatalog(100)
  const schedule = scheduleId ? scheduleMap.get(scheduleId) : undefined

  const manifestQuery = useQuery({
    queryKey: staffKeys.manifest(scheduleId ?? ''),
    queryFn: () => staffApi.getManifest(scheduleId!),
    enabled: Boolean(scheduleId),
  })

  const boardMutation = useMutation({
    mutationFn: (bookingId: string) => staffApi.boardPassenger(bookingId),
    onMutate: (bookingId) => setBoardingId(bookingId),
    onSuccess: () => {
      toast.success(t('staff:boardSuccessTitle'))
      void queryClient.invalidateQueries({
        queryKey: staffKeys.manifest(scheduleId ?? ''),
      })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, t))
    },
    onSettled: () => setBoardingId(null),
  })

  const passengers = useMemo(
    () => manifestQuery.data?.passengers ?? [],
    [manifestQuery.data?.passengers],
  )

  const counts = useMemo(() => {
    let confirmed = 0
    let boarded = 0
    for (const p of passengers) {
      const s = p.status.toUpperCase()
      if (s === 'CONFIRMED') confirmed += 1
      if (s === 'BOARDED') boarded += 1
    }
    return { total: passengers.length, confirmed, boarded }
  }, [passengers])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const sorted = [...passengers].sort((a, b) =>
      a.seat_number.localeCompare(b.seat_number),
    )
    if (!q) return sorted
    return sorted.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.seat_number.toLowerCase().includes(q) ||
        p.booking_id.toLowerCase().includes(q),
    )
  }, [passengers, search])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to="/staff">
            <ArrowLeft />
            <span>{t('staff:backToSchedules')}</span>
          </Link>
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={manifestQuery.isFetching}
          onClick={() => void manifestQuery.refetch()}
        >
          <RefreshCw className={manifestQuery.isFetching ? 'animate-spin' : undefined} />
          <span>{t('staff:refresh')}</span>
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {schedule?.route
            ? `${schedule.route.origin} → ${schedule.route.destination}`
            : t('staff:manifestIndexTitle')}
        </h1>
        {schedule ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatDate(schedule.departure_time, lang)} ·{' '}
            {formatTime(schedule.departure_time)}
            {schedule.bus ? ` · ${schedule.bus.operator_name} (${schedule.bus.plate_number})` : ''}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: t('staff:totalPassengers'), value: counts.total },
          { label: t('staff:confirmedCount'), value: counts.confirmed },
          { label: t('staff:boardedCount'), value: counts.boarded },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-3.5 text-center">
              <p className="text-xl font-semibold text-foreground tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('staff:searchPlaceholder')}
          className="pl-9"
        />
      </div>

      {manifestQuery.isError ? (
        <Alert variant="danger" className="items-center justify-between">
          <AlertDescription>{getApiErrorMessage(manifestQuery.error, t)}</AlertDescription>
          <Button variant="outline" size="sm" onClick={() => void manifestQuery.refetch()}>
            {t('common:actions.retry')}
          </Button>
        </Alert>
      ) : null}

      {manifestQuery.isLoading ? (
        <div className="space-y-2.5">
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
          <Skeleton className="h-16 w-full rounded-lg" />
        </div>
      ) : null}

      {!manifestQuery.isLoading && !manifestQuery.isError && passengers.length === 0 ? (
        <EmptyState
          icon={<Users className="size-7" />}
          title={t('staff:noPassengersTitle')}
          description={t('staff:noPassengersDescription')}
        />
      ) : null}

      {!manifestQuery.isLoading &&
      !manifestQuery.isError &&
      passengers.length > 0 &&
      filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {t('staff:noSearchMatches')}
        </p>
      ) : null}

      {!manifestQuery.isLoading && !manifestQuery.isError && filtered.length > 0 ? (
        <Card>
          <CardContent className="divide-y divide-border p-0">
            {filtered.map((p) => {
              const status = p.status.toUpperCase()
              const canBoard = status === 'CONFIRMED'
              const isBoarding = boardingId === p.booking_id

              return (
                <div
                  key={p.booking_id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 min-w-11 shrink-0 items-center justify-center rounded-md border border-border bg-muted font-mono text-xs font-semibold text-foreground tabular-nums">
                      {p.seat_number}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {p.name || t('staff:unnamedPassenger')}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        #{shortId(p.booking_id)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {canBoard ? (
                      <Button
                        size="sm"
                        disabled={isBoarding}
                        onClick={() => boardMutation.mutate(p.booking_id)}
                      >
                        <Check />
                        <span>
                          {isBoarding ? t('staff:boarding') : t('staff:boardAction')}
                        </span>
                      </Button>
                    ) : (
                      <StatusBadge status={p.status} />
                    )}
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

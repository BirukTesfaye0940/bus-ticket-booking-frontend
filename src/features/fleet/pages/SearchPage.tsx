import { ArrowRight, BusFront, Clock, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'
import { formatCurrency, formatDate, formatDuration, formatTime } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

const ALL_VALUE = '__all__'

export function SearchPage() {
  const { t, i18n } = useTranslation(['passenger', 'common', 'errors'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const { schedules, origins, destinations, operators, isLoading, isError, error, refetch } =
    useFleetCatalog(100)

  const [origin, setOrigin] = useState<string>(ALL_VALUE)
  const [destination, setDestination] = useState<string>(ALL_VALUE)
  const [operator, setOperator] = useState<string>(ALL_VALUE)
  const [date, setDate] = useState<string>('')

  const filtered = useMemo(() => {
    return schedules
      .filter((s) => {
        if (origin !== ALL_VALUE && s.route?.origin !== origin) return false
        if (destination !== ALL_VALUE && s.route?.destination !== destination) return false
        const opName = s.bus?.operator_name ?? s.operator_name ?? ''
        if (operator !== ALL_VALUE && opName !== operator) return false
        if (date && !s.departure_time.startsWith(date)) return false
        return true
      })
      .sort((a, b) => a.departure_time.localeCompare(b.departure_time))
  }, [schedules, origin, destination, operator, date])

  const hasFilters =
    origin !== ALL_VALUE ||
    destination !== ALL_VALUE ||
    operator !== ALL_VALUE ||
    Boolean(date)

  const clearFilters = () => {
    setOrigin(ALL_VALUE)
    setDestination(ALL_VALUE)
    setOperator(ALL_VALUE)
    setDate('')
  }

  return (
    <div className="space-y-8">
      <section className="space-y-5">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {t('passenger:heroTitle')}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            {t('passenger:heroSubtitle')}
          </p>
        </div>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="search-origin">{t('passenger:origin')}</Label>
                <Select value={origin} onValueChange={setOrigin}>
                  <SelectTrigger id="search-origin">
                    <SelectValue placeholder={t('passenger:allOrigins')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_VALUE}>{t('passenger:allOrigins')}</SelectItem>
                    {origins.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="search-destination">{t('passenger:destination')}</Label>
                <Select value={destination} onValueChange={setDestination}>
                  <SelectTrigger id="search-destination">
                    <SelectValue placeholder={t('passenger:allDestinations')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_VALUE}>
                      {t('passenger:allDestinations')}
                    </SelectItem>
                    {destinations.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="search-operator">{t('passenger:operator')}</Label>
                <Select value={operator} onValueChange={setOperator}>
                  <SelectTrigger id="search-operator">
                    <SelectValue
                      placeholder={t('passenger:allOperators', {
                        defaultValue: 'All operators',
                      })}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL_VALUE}>
                      {t('passenger:allOperators', { defaultValue: 'All operators' })}
                    </SelectItem>
                    {operators.map((op) => (
                      <SelectItem key={op} value={op}>
                        {op}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="search-date">{t('passenger:date')}</Label>
                <Input
                  id="search-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="tabular-nums"
                />
              </div>

              <Button
                variant="outline"
                onClick={clearFilters}
                disabled={!hasFilters}
                className="sm:w-auto"
              >
                {t('passenger:clearFilters')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t('passenger:departuresHeading')}
          </h2>
          {!isLoading && !isError ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {t('passenger:resultsCount', { count: filtered.length })}
            </span>
          ) : null}
        </div>

        {isError ? (
          <Alert variant="danger" className="items-center justify-between">
            <AlertDescription>{getApiErrorMessage(error, t)}</AlertDescription>
            <Button variant="outline" size="sm" onClick={refetch}>
              {t('common:actions.retry')}
            </Button>
          </Alert>
        ) : null}

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        ) : null}

        {!isLoading && !isError && filtered.length === 0 ? (
          <EmptyState
            icon={<MapPin className="size-7" />}
            title={t('passenger:noTripsTitle')}
            description={t('passenger:noTripsDescription')}
            action={
              hasFilters ? (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  {t('passenger:clearFilters')}
                </Button>
              ) : undefined
            }
          />
        ) : null}

        {!isLoading && !isError && filtered.length > 0 ? (
          <div className="space-y-3">
            {filtered.map((s) => {
              const duration = s.route?.estimated_duration_mins
                ? formatDuration(s.route.estimated_duration_mins, lang)
                : null

              return (
                <Card
                  key={s.id}
                  className="transition-colors hover:border-primary/40"
                >
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="text-lg font-semibold tracking-tight text-foreground tabular-nums">
                          {formatTime(s.departure_time)}
                        </span>
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                        <span className="text-lg font-semibold tracking-tight text-foreground tabular-nums">
                          {formatTime(s.arrival_time)}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {formatDate(s.departure_time, lang)}
                        </span>
                        <StatusBadge status={s.status} />
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className="font-medium text-foreground">
                          {s.route
                            ? `${s.route.origin} → ${s.route.destination}`
                            : s.route_id}
                        </span>
                        {duration ? (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                            <Clock className="size-3.5" />
                            {duration}
                          </span>
                        ) : null}
                      </div>

                      {s.bus ? (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <BusFront className="size-3.5 shrink-0" />
                          <span>{s.bus.operator_name}</span>
                          <span className="font-mono">{s.bus.plate_number}</span>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <span className="text-base font-semibold text-foreground tabular-nums">
                        {formatCurrency(s.price, lang)}
                      </span>
                      <Button size="sm" asChild>
                        <Link to={`/schedules/${s.id}`}>{t('passenger:selectSeat')}</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : null}
      </section>
    </div>
  )
}

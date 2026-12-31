import { ArrowRight, BusFront, ChevronRight, ClipboardList } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/features/auth/useAuth'
import { useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDate, formatTime } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

export function StaffManifestIndexPage() {
  const { t, i18n } = useTranslation(['staff', 'common', 'errors'])
  const { user } = useAuth()
  const companyId = user?.role === 'ROLE_SUPER_ADMIN' ? undefined : user?.company_id
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const { schedules, isLoading, isError, error, refetch } = useFleetCatalog(100, companyId)

  const sorted = useMemo(
    () => [...schedules].sort((a, b) => a.departure_time.localeCompare(b.departure_time)),
    [schedules],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('staff:manifestIndexTitle')}
        description={t('staff:manifestIndexSubtitle')}
      />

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
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      ) : null}

      {!isLoading && !isError && sorted.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-7" />}
          title={t('staff:noSchedulesTitle')}
          description={t('staff:noSchedulesDescription')}
        />
      ) : null}

      {!isLoading && !isError && sorted.length > 0 ? (
        <div className="space-y-2.5">
          {sorted.map((s) => (
            <Link
              key={s.id}
              to={`/staff/manifest/${s.id}`}
              className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="transition-colors hover:border-primary/40">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-foreground tabular-nums">
                        {formatTime(s.departure_time)}
                      </span>
                      <ArrowRight className="size-3.5 text-muted-foreground" />
                      <span className="text-base font-semibold text-foreground tabular-nums">
                        {formatTime(s.arrival_time)}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatDate(s.departure_time, lang)}
                      </span>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="truncate text-sm font-medium text-foreground">
                      {s.route ? `${s.route.origin} → ${s.route.destination}` : s.route_id}
                    </p>
                    {s.bus ? (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <BusFront className="size-3.5 shrink-0" />
                        <span>{s.bus.operator_name}</span>
                        <span className="font-mono">{s.bus.plate_number}</span>
                      </div>
                    ) : null}
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  )
}

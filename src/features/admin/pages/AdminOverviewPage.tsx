import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { adminApi, adminKeys } from '@/features/admin/admin-api'
import { useAuth } from '@/features/auth/useAuth'
import { getApiErrorMessage } from '@/lib/errors'
import { formatCurrency } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

export function AdminOverviewPage() {
  const { t, i18n } = useTranslation(['admin', 'common', 'errors'])
  const { user } = useAuth()
  const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN'
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'

  const fleetMetrics = useQuery({
    queryKey: adminKeys.fleetMetrics(),
    queryFn: adminApi.getFleetMetrics,
  })

  const bookingMetrics = useQuery({
    queryKey: adminKeys.bookingMetrics(),
    queryFn: adminApi.getBookingMetrics,
  })

  const failedNotifications = useQuery({
    queryKey: adminKeys.failedNotifications(20, 0),
    queryFn: () => adminApi.listFailedNotifications(20, 0),
  })

  const failedCount = failedNotifications.data?.length ?? 0

  return (
    <div className="space-y-8">
      <PageHeader
        title={t('admin:overview.title')}
        description={t('admin:overview.subtitle')}
      />

      {failedCount > 0 ? (
        <Alert variant="pending" className="items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="size-4 shrink-0" />
            <AlertDescription>
              {t('admin:overview.failedNotificationsAlert', { count: failedCount })}
            </AlertDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/notifications">
              {t('admin:overview.reviewNotifications')}
            </Link>
          </Button>
        </Alert>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          {t('admin:overview.fleetSection')}
        </h2>

        {fleetMetrics.isError ? (
          <Alert variant="danger">
            <AlertDescription>
              {getApiErrorMessage(fleetMetrics.error, t)}
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              label: t('admin:overview.totalBuses'),
              value: fleetMetrics.data?.total_buses ?? 0,
            },
            {
              label: t('admin:overview.totalRoutes'),
              value: fleetMetrics.data?.total_routes ?? 0,
            },
            {
              label: t('admin:overview.activeSchedules'),
              value: fleetMetrics.data?.active_schedules ?? 0,
            },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="p-5">
                <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                {fleetMetrics.isLoading ? (
                  <Skeleton className="mt-2 h-8 w-16" />
                ) : (
                  <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                    {item.value}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          {t('admin:overview.bookingSection')}
        </h2>

        {bookingMetrics.isError ? (
          <Alert variant="danger">
            <AlertDescription>
              {getApiErrorMessage(bookingMetrics.error, t)}
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: t('admin:overview.totalRevenue'),
              value: formatCurrency(bookingMetrics.data?.total_revenue ?? 0, lang),
            },
            {
              label: t('admin:overview.totalBookings'),
              value: String(bookingMetrics.data?.total_bookings ?? 0),
            },
            {
              label: t('admin:overview.confirmedBookings'),
              value: String(bookingMetrics.data?.confirmed_bookings ?? 0),
            },
            {
              label: t('admin:overview.boardedPassengers'),
              value: String(bookingMetrics.data?.boarded_passengers ?? 0),
            },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="p-5">
                <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                {bookingMetrics.isLoading ? (
                  <Skeleton className="mt-2 h-8 w-24" />
                ) : (
                  <p className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                    {item.value}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          {t('admin:overview.quickActions')}
        </h2>
        <div className="flex flex-wrap gap-2">
          {(isSuperAdmin
            ? [
                {
                  to: '/admin/companies',
                  label: t('admin:nav.companies', { defaultValue: 'Companies' }),
                },
                { to: '/admin/notifications', label: t('admin:nav.notifications') },
              ]
            : [
                { to: '/admin/buses', label: t('admin:nav.buses') },
                { to: '/admin/routes', label: t('admin:nav.routes') },
                { to: '/admin/schedules', label: t('admin:nav.schedules') },
                { to: '/admin/staff', label: t('admin:nav.staff') },
                { to: '/staff', label: t('common:nav.staffPortal') },
              ]
          ).map((link) => (
            <Button key={link.to} variant="outline" size="sm" asChild>
              <Link to={link.to}>
                <span>{link.label}</span>
                <ArrowUpRight />
              </Link>
            </Button>
          ))}
        </div>
      </section>
    </div>
  )
}

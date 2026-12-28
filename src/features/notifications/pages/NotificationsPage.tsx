import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  notificationsApi,
  notificationsKeys,
} from '@/features/notifications/notifications-api'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

const PAGE_SIZE = 20

export function NotificationsPage() {
  const { t, i18n } = useTranslation(['passenger', 'common', 'errors'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const [offset, setOffset] = useState(0)

  const query = useQuery({
    queryKey: notificationsKeys.mine(PAGE_SIZE, offset),
    queryFn: () => notificationsApi.listMine(PAGE_SIZE, offset),
  })

  const items = query.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('passenger:notificationsTitle')}
        description={t('passenger:notificationsSubtitle')}
      />

      {query.isError ? (
        <Alert variant="danger" className="items-center justify-between">
          <AlertDescription>{getApiErrorMessage(query.error, t)}</AlertDescription>
          <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
            {t('common:actions.retry')}
          </Button>
        </Alert>
      ) : null}

      {query.isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg" />
        </div>
      ) : null}

      {!query.isLoading && !query.isError && items.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-7" />}
          title={t('passenger:noNotificationsTitle')}
          description={t('passenger:noNotificationsDescription')}
        />
      ) : null}

      {!query.isLoading && !query.isError && items.length > 0 ? (
        <div className="space-y-3">
          <Card>
            <CardContent className="divide-y divide-border p-0">
              {items.map((n) => {
                const typeLabel = t(`passenger:notificationTypes.${n.type}`, {
                  defaultValue: n.type.replace(/^NOTIFICATION_TYPE_/, '').replaceAll('_', ' '),
                })
                const channelLabel = t(`passenger:channels.${n.channel}`, {
                  defaultValue: n.channel.replace(/^CHANNEL_/, ''),
                })
                const metaEntries = n.metadata ? Object.entries(n.metadata) : []

                return (
                  <div
                    key={n.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {typeLabel}
                        </span>
                        <Badge variant="neutral">{channelLabel}</Badge>
                        <StatusBadge status={n.status} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {n.recipient}
                      </p>
                      {metaEntries.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {metaEntries.map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-sm bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums"
                            >
                              {k.replaceAll('_', ' ')}: {v}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatDateTime(n.sent_at || n.created_at, lang)}
                    </span>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <PaginationBar
            offset={offset}
            limit={PAGE_SIZE}
            itemCount={items.length}
            onOffsetChange={setOffset}
          />
        </div>
      ) : null}
    </div>
  )
}

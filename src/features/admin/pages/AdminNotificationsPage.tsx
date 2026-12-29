import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { adminApi, adminKeys } from '@/features/admin/admin-api'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

const PAGE_SIZE = 20

export function AdminNotificationsPage() {
  const { t, i18n } = useTranslation(['admin', 'passenger', 'common', 'errors'])
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const queryClient = useQueryClient()
  const [offset, setOffset] = useState(0)
  const [retryingId, setRetryingId] = useState<string | null>(null)

  const query = useQuery({
    queryKey: adminKeys.failedNotifications(PAGE_SIZE, offset),
    queryFn: () => adminApi.listFailedNotifications(PAGE_SIZE, offset),
  })

  const retryMutation = useMutation({
    mutationFn: (id: string) => adminApi.retryNotification(id),
    onMutate: (id) => setRetryingId(id),
    onSuccess: () => {
      toast.success(t('admin:notifications.retrySuccess'))
      void queryClient.invalidateQueries({ queryKey: adminKeys.all })
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t)),
    onSettled: () => setRetryingId(null),
  })

  const items = query.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:notifications.title')}
        description={t('admin:notifications.subtitle')}
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw className={query.isFetching ? 'animate-spin' : undefined} />
            <span>{t('common:actions.refresh')}</span>
          </Button>
        }
      />

      {query.isError ? (
        <Alert variant="danger">
          <AlertDescription>{getApiErrorMessage(query.error, t)}</AlertDescription>
        </Alert>
      ) : null}

      {query.isLoading ? (
        <Skeleton className="h-48 w-full rounded-lg" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="size-7 text-primary" />}
          title={t('admin:notifications.emptyTitle')}
          description={t('admin:notifications.emptyDescription')}
        />
      ) : (
        <div className="space-y-3">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin:notifications.type')}</TableHead>
                  <TableHead>{t('admin:notifications.recipient')}</TableHead>
                  <TableHead>{t('admin:notifications.channel')}</TableHead>
                  <TableHead>{t('admin:notifications.status')}</TableHead>
                  <TableHead>{t('admin:notifications.createdAt')}</TableHead>
                  <TableHead className="text-right">
                    {t('admin:notifications.action')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((n) => {
                  const isVerification =
                    n.type === 'NOTIFICATION_TYPE_EMAIL_VERIFICATION'
                  const isRetrying = retryingId === n.id

                  return (
                    <TableRow key={n.id}>
                      <TableCell className="font-medium">
                        {t(`passenger:notificationTypes.${n.type}`, {
                          defaultValue: n.type
                            .replace(/^NOTIFICATION_TYPE_/, '')
                            .replaceAll('_', ' '),
                        })}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {n.recipient}
                      </TableCell>
                      <TableCell>
                        <Badge variant="neutral">
                          {t(`passenger:channels.${n.channel}`, {
                            defaultValue: n.channel.replace(/^CHANNEL_/, ''),
                          })}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={n.status} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {formatDateTime(n.created_at, lang)}
                      </TableCell>
                      <TableCell className="text-right">
                        {isVerification ? (
                          <span className="text-xs text-muted-foreground">
                            {t('admin:notifications.verificationNoRetry')}
                          </span>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isRetrying}
                            onClick={() => retryMutation.mutate(n.id)}
                          >
                            {isRetrying
                              ? t('admin:notifications.retrying')
                              : t('admin:notifications.retryAction')}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>

          <PaginationBar
            offset={offset}
            limit={PAGE_SIZE}
            itemCount={items.length}
            onOffsetChange={setOffset}
          />
        </div>
      )}
    </div>
  )
}

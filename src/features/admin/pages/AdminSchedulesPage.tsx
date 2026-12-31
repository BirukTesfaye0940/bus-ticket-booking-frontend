import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, CalendarClock, Plus } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PaginationBar } from '@/components/shared/PaginationBar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { adminApi, adminKeys } from '@/features/admin/admin-api'
import {
  createScheduleSchema,
  type CreateScheduleFormValues,
} from '@/features/admin/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { fleetApi } from '@/features/fleet/fleet-api'
import { fleetKeys, useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'
import { formatCurrency, formatDateTime, shortId } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

const PAGE_SIZE = 20
const SCHEDULE_STATUSES = ['SCHEDULED', 'BOARDING', 'DEPARTED', 'CANCELLED'] as const

export function AdminSchedulesPage() {
  const { t, i18n } = useTranslation(['admin', 'common', 'errors'])
  const { user } = useAuth()
  const companyId = user?.role === 'ROLE_BUS_WORKER_ADMIN' ? user.company_id : undefined
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const queryClient = useQueryClient()
  const [offset, setOffset] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { buses, routes, busMap, routeMap } = useFleetCatalog(100, companyId)
  const schedulesQuery = useQuery({
    queryKey: fleetKeys.schedules(PAGE_SIZE, offset, companyId),
    queryFn: () => fleetApi.listSchedules(PAGE_SIZE, offset, companyId),
  })

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      route_id: '',
      bus_id: '',
      departure_time: '',
      arrival_time: '',
      price: 450,
      status: 'SCHEDULED',
    },
  })

  const createMutation = useMutation({
    mutationFn: (values: CreateScheduleFormValues) =>
      adminApi.createSchedule({
        route_id: values.route_id,
        bus_id: values.bus_id,
        departure_time: new Date(values.departure_time).toISOString(),
        arrival_time: new Date(values.arrival_time).toISOString(),
        price: values.price,
        status: values.status,
      }),
    onSuccess: () => {
      toast.success(t('admin:schedules.created'))
      setSubmitError(null)
      setDialogOpen(false)
      reset()
      void queryClient.invalidateQueries({ queryKey: fleetKeys.all })
      void queryClient.invalidateQueries({ queryKey: adminKeys.fleetMetrics() })
    },
    onError: (err) => setSubmitError(getApiErrorMessage(err, t)),
  })

  const schedules = schedulesQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:schedules.title')}
        description={t('admin:schedules.subtitle')}
        actions={
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus />
            <span>{t('admin:schedules.addAction')}</span>
          </Button>
        }
      />

      {schedulesQuery.isError ? (
        <Alert variant="danger">
          <AlertDescription>
            {getApiErrorMessage(schedulesQuery.error, t)}
          </AlertDescription>
        </Alert>
      ) : null}

      {schedulesQuery.isLoading ? (
        <Skeleton className="h-48 w-full rounded-lg" />
      ) : schedules.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="size-7" />}
          title={t('admin:schedules.emptyTitle')}
          description={t('admin:schedules.emptyDescription')}
          action={
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus />
              <span>{t('admin:schedules.addAction')}</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin:schedules.route')}</TableHead>
                  <TableHead>{t('admin:schedules.bus')}</TableHead>
                  <TableHead>{t('admin:schedules.departureTime')}</TableHead>
                  <TableHead className="text-right">
                    {t('admin:schedules.price')}
                  </TableHead>
                  <TableHead>{t('admin:schedules.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((s) => {
                  const route = routeMap.get(s.route_id)
                  const bus = busMap.get(s.bus_id)
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">
                        {route
                          ? `${route.origin} → ${route.destination}`
                          : shortId(s.route_id)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {bus ? (
                          <span>
                            {bus.operator_name}{' '}
                            <span className="font-mono">({bus.plate_number})</span>
                          </span>
                        ) : (
                          shortId(s.bus_id)
                        )}
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">
                        {formatDateTime(s.departure_time, lang)}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(s.price, lang)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={s.status} />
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
            itemCount={schedules.length}
            onOffsetChange={setOffset}
          />
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!createMutation.isPending) {
            setSubmitError(null)
            setDialogOpen(open)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin:schedules.dialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('admin:schedules.dialogDescription')}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit((values) => createMutation.mutate(values))}
            className="space-y-4"
            noValidate
          >
            {submitError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="sched-route">{t('admin:schedules.route')}</Label>
              <Controller
                control={control}
                name="route_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="sched-route">
                      <SelectValue placeholder={t('admin:schedules.routePlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {routes.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.origin} → {r.destination}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.route_id?.message ? (
                <p className="text-xs text-destructive">{t(errors.route_id.message)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sched-bus">{t('admin:schedules.bus')}</Label>
              <Controller
                control={control}
                name="bus_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="sched-bus">
                      <SelectValue placeholder={t('admin:schedules.busPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {buses.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {b.operator_name} · {b.plate_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.bus_id?.message ? (
                <p className="text-xs text-destructive">{t(errors.bus_id.message)}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="sched-dep">{t('admin:schedules.departureTime')}</Label>
                <Input
                  id="sched-dep"
                  type="datetime-local"
                  className="tabular-nums"
                  {...register('departure_time')}
                />
                {errors.departure_time?.message ? (
                  <p className="text-xs text-destructive">
                    {t(errors.departure_time.message)}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sched-arr">{t('admin:schedules.arrivalTime')}</Label>
                <Input
                  id="sched-arr"
                  type="datetime-local"
                  className="tabular-nums"
                  {...register('arrival_time')}
                />
                {errors.arrival_time?.message ? (
                  <p className="text-xs text-destructive">
                    {t(errors.arrival_time.message)}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="sched-price">{t('admin:schedules.price')}</Label>
                <Input
                  id="sched-price"
                  type="number"
                  step="0.01"
                  min={1}
                  className="tabular-nums"
                  {...register('price', { valueAsNumber: true })}
                />
                {errors.price?.message ? (
                  <p className="text-xs text-destructive">{t(errors.price.message)}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sched-status">{t('admin:schedules.status')}</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="sched-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SCHEDULE_STATUSES.map((st) => (
                          <SelectItem key={st} value={st}>
                            {t(`common:status.${st}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {t('common:actions.save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

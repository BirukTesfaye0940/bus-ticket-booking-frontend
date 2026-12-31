import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, Map as MapIcon, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { PaginationBar } from '@/components/shared/PaginationBar'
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
import { createRouteSchema, type CreateRouteFormValues } from '@/features/admin/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { fleetApi } from '@/features/fleet/fleet-api'
import { fleetKeys } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'
import { formatDuration } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

const PAGE_SIZE = 20

export function AdminRoutesPage() {
  const { t, i18n } = useTranslation(['admin', 'common', 'errors'])
  const { user } = useAuth()
  const companyId = user?.role === 'ROLE_BUS_WORKER_ADMIN' ? user.company_id : undefined
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const queryClient = useQueryClient()
  const [offset, setOffset] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const routesQuery = useQuery({
    queryKey: fleetKeys.routes(PAGE_SIZE, offset, companyId),
    queryFn: () => fleetApi.listRoutes(PAGE_SIZE, offset, companyId),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateRouteFormValues>({
    resolver: zodResolver(createRouteSchema),
    defaultValues: {
      origin: '',
      destination: '',
      distance_km: 275,
      estimated_duration_mins: 300,
    },
  })

  const createMutation = useMutation({
    mutationFn: (values: CreateRouteFormValues) =>
      adminApi.createRoute({
        origin: values.origin.trim(),
        destination: values.destination.trim(),
        distance_km: values.distance_km,
        estimated_duration_mins: values.estimated_duration_mins,
      }),
    onSuccess: () => {
      toast.success(t('admin:routes.created'))
      setSubmitError(null)
      setDialogOpen(false)
      reset()
      void queryClient.invalidateQueries({ queryKey: fleetKeys.all })
      void queryClient.invalidateQueries({ queryKey: adminKeys.fleetMetrics() })
    },
    onError: (err) => setSubmitError(getApiErrorMessage(err, t)),
  })

  const routes = routesQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:routes.title')}
        description={t('admin:routes.subtitle')}
        actions={
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus />
            <span>{t('admin:routes.addAction')}</span>
          </Button>
        }
      />

      {routesQuery.isError ? (
        <Alert variant="danger">
          <AlertDescription>{getApiErrorMessage(routesQuery.error, t)}</AlertDescription>
        </Alert>
      ) : null}

      {routesQuery.isLoading ? (
        <Skeleton className="h-48 w-full rounded-lg" />
      ) : routes.length === 0 ? (
        <EmptyState
          icon={<MapIcon className="size-7" />}
          title={t('admin:routes.emptyTitle')}
          description={t('admin:routes.emptyDescription')}
          action={
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus />
              <span>{t('admin:routes.addAction')}</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin:routes.origin')}</TableHead>
                  <TableHead>{t('admin:routes.destination')}</TableHead>
                  <TableHead className="text-right">{t('admin:routes.distanceKm')}</TableHead>
                  <TableHead className="text-right">
                    {t('admin:routes.durationMins')}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {routes.map((route) => (
                  <TableRow key={route.id}>
                    <TableCell className="font-medium">{route.origin}</TableCell>
                    <TableCell className="font-medium">{route.destination}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {route.distance_km} km
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">
                      {formatDuration(route.estimated_duration_mins, lang)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <PaginationBar
            offset={offset}
            limit={PAGE_SIZE}
            itemCount={routes.length}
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
            <DialogTitle>{t('admin:routes.dialogTitle')}</DialogTitle>
            <DialogDescription>{t('admin:routes.dialogDescription')}</DialogDescription>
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
              <Label htmlFor="route-origin">{t('admin:routes.origin')}</Label>
              <Input
                id="route-origin"
                placeholder={t('admin:routes.originPlaceholder')}
                {...register('origin')}
              />
              {errors.origin?.message ? (
                <p className="text-xs text-destructive">{t(errors.origin.message)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="route-dest">{t('admin:routes.destination')}</Label>
              <Input
                id="route-dest"
                placeholder={t('admin:routes.destinationPlaceholder')}
                {...register('destination')}
              />
              {errors.destination?.message ? (
                <p className="text-xs text-destructive">
                  {t(errors.destination.message)}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="route-km">{t('admin:routes.distanceKm')}</Label>
                <Input
                  id="route-km"
                  type="number"
                  min={1}
                  className="tabular-nums"
                  {...register('distance_km', { valueAsNumber: true })}
                />
                {errors.distance_km?.message ? (
                  <p className="text-xs text-destructive">
                    {t(errors.distance_km.message)}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="route-mins">{t('admin:routes.durationMins')}</Label>
                <Input
                  id="route-mins"
                  type="number"
                  min={1}
                  className="tabular-nums"
                  {...register('estimated_duration_mins', { valueAsNumber: true })}
                />
                {errors.estimated_duration_mins?.message ? (
                  <p className="text-xs text-destructive">
                    {t(errors.estimated_duration_mins.message)}
                  </p>
                ) : null}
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

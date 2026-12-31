import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, Bus as BusIcon, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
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
import { createBusSchema, type CreateBusFormValues } from '@/features/admin/schemas'
import { useAuth } from '@/features/auth/useAuth'
import { fleetApi } from '@/features/fleet/fleet-api'
import { fleetKeys } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'

const PAGE_SIZE = 20

export function AdminBusesPage() {
  const { t } = useTranslation(['admin', 'common', 'errors'])
  const { user } = useAuth()
  const companyId = user?.role === 'ROLE_BUS_WORKER_ADMIN' ? user.company_id : undefined
  const queryClient = useQueryClient()
  const [offset, setOffset] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const busesQuery = useQuery({
    queryKey: fleetKeys.buses(PAGE_SIZE, offset, companyId),
    queryFn: () => fleetApi.listBuses(PAGE_SIZE, offset, companyId),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateBusFormValues>({
    resolver: zodResolver(createBusSchema),
    defaultValues: {
      plate_number: '',
      operator_name: '',
      capacity: 48,
    },
  })

  const createMutation = useMutation({
    mutationFn: (values: CreateBusFormValues) =>
      adminApi.createBus({
        plate_number: values.plate_number.trim().toUpperCase(),
        operator_name: values.operator_name.trim(),
        capacity: values.capacity,
      }),
    onSuccess: () => {
      toast.success(t('admin:buses.created'))
      setSubmitError(null)
      setDialogOpen(false)
      reset()
      void queryClient.invalidateQueries({ queryKey: fleetKeys.all })
      void queryClient.invalidateQueries({ queryKey: adminKeys.fleetMetrics() })
    },
    onError: (err) => setSubmitError(getApiErrorMessage(err, t)),
  })

  const buses = busesQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:buses.title')}
        description={t('admin:buses.subtitle')}
        actions={
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus />
            <span>{t('admin:buses.addAction')}</span>
          </Button>
        }
      />

      {busesQuery.isError ? (
        <Alert variant="danger">
          <AlertDescription>{getApiErrorMessage(busesQuery.error, t)}</AlertDescription>
        </Alert>
      ) : null}

      {busesQuery.isLoading ? (
        <Skeleton className="h-48 w-full rounded-lg" />
      ) : buses.length === 0 ? (
        <EmptyState
          icon={<BusIcon className="size-7" />}
          title={t('admin:buses.emptyTitle')}
          description={t('admin:buses.emptyDescription')}
          action={
            <Button size="sm" onClick={() => setDialogOpen(true)}>
              <Plus />
              <span>{t('admin:buses.addAction')}</span>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin:buses.plateNumber')}</TableHead>
                  <TableHead>{t('admin:buses.operatorName')}</TableHead>
                  <TableHead className="text-right">{t('admin:buses.capacity')}</TableHead>
                  <TableHead className="text-right">{t('admin:notifications.action')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {buses.map((bus) => (
                  <TableRow key={bus.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {bus.plate_number}
                    </TableCell>
                    <TableCell className="font-medium">{bus.operator_name}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {bus.capacity}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/admin/buses/${bus.id}/seats`}>
                          {t('admin:buses.seatsAction')}
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <PaginationBar
            offset={offset}
            limit={PAGE_SIZE}
            itemCount={buses.length}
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
            <DialogTitle>{t('admin:buses.dialogTitle')}</DialogTitle>
            <DialogDescription>{t('admin:buses.dialogDescription')}</DialogDescription>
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
              <Label htmlFor="bus-plate">{t('admin:buses.plateNumber')}</Label>
              <Input
                id="bus-plate"
                placeholder={t('admin:buses.platePlaceholder')}
                className="font-mono uppercase"
                {...register('plate_number')}
              />
              {errors.plate_number?.message ? (
                <p className="text-xs text-destructive">
                  {t(errors.plate_number.message)}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bus-operator">{t('admin:buses.operatorName')}</Label>
              <Input
                id="bus-operator"
                placeholder={t('admin:buses.operatorPlaceholder')}
                {...register('operator_name')}
              />
              {errors.operator_name?.message ? (
                <p className="text-xs text-destructive">
                  {t(errors.operator_name.message)}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bus-capacity">{t('admin:buses.capacity')}</Label>
              <Input
                id="bus-capacity"
                type="number"
                min={1}
                className="tabular-nums"
                {...register('capacity', { valueAsNumber: true })}
              />
              {errors.capacity?.message ? (
                <p className="text-xs text-destructive">{t(errors.capacity.message)}</p>
              ) : null}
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

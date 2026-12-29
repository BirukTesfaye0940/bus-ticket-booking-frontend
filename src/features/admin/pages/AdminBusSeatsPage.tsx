import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, ArrowLeft, Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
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
import { Skeleton } from '@/components/ui/skeleton'
import { adminApi } from '@/features/admin/admin-api'
import { createSeatSchema, type CreateSeatFormValues } from '@/features/admin/schemas'
import { SeatMap } from '@/features/fleet/components/SeatMap'
import { fleetApi } from '@/features/fleet/fleet-api'
import { fleetKeys, useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import { getApiErrorMessage } from '@/lib/errors'

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function AdminBusSeatsPage() {
  const { busId } = useParams<{ busId: string }>()
  const { t } = useTranslation(['admin', 'errors'])
  const queryClient = useQueryClient()
  const { busMap } = useFleetCatalog(100)
  const bus = busId ? busMap.get(busId) : undefined

  const seatsQuery = useQuery({
    queryKey: fleetKeys.seats(busId ?? ''),
    queryFn: () => fleetApi.listBusSeats(busId!),
    enabled: Boolean(busId),
  })

  const [singleError, setSingleError] = useState<string | null>(null)
  const [batchRows, setBatchRows] = useState(10)
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(
    null,
  )
  const [batchError, setBatchError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSeatFormValues>({
    resolver: zodResolver(createSeatSchema),
    defaultValues: { seat_number: '', is_window: true, is_aisle: false },
  })

  const addSeatMutation = useMutation({
    mutationFn: (values: CreateSeatFormValues) =>
      adminApi.createBusSeat(busId!, {
        seat_number: values.seat_number.trim().toUpperCase(),
        is_window: values.is_window,
        is_aisle: values.is_aisle,
      }),
    onSuccess: (created) => {
      setSingleError(null)
      toast.success(t('admin:seats.seatAdded', { seat: created.seat_number }))
      reset({ seat_number: '', is_window: true, is_aisle: false })
      void queryClient.invalidateQueries({ queryKey: fleetKeys.seats(busId ?? '') })
    },
    onError: (err) => setSingleError(getApiErrorMessage(err, t)),
  })

  const handleBatchGenerate = async () => {
    if (!busId || batchProgress) return
    const safeRows = Math.max(1, Math.min(20, Math.floor(batchRows)))
    const existing = new Set((seatsQuery.data ?? []).map((s) => s.seat_number.toUpperCase()))

    const queue: Array<{ seat_number: string; is_window: boolean; is_aisle: boolean }> = []
    for (let r = 0; r < safeRows; r += 1) {
      const letter = ROW_LETTERS[r]
      if (!letter) break
      for (let col = 1; col <= 4; col += 1) {
        const seat_number = `${letter}${col}`
        if (existing.has(seat_number)) continue
        queue.push({
          seat_number,
          is_window: col === 1 || col === 4,
          is_aisle: col === 2 || col === 3,
        })
      }
    }

    if (queue.length === 0) return

    setBatchError(null)
    setBatchProgress({ done: 0, total: queue.length })
    let done = 0
    try {
      for (const seat of queue) {
        await adminApi.createBusSeat(busId, seat)
        done += 1
        setBatchProgress({ done, total: queue.length })
      }
      toast.success(t('admin:seats.batchDone', { count: done }))
      await queryClient.invalidateQueries({ queryKey: fleetKeys.seats(busId) })
    } catch (err) {
      setBatchError(getApiErrorMessage(err, t))
      await queryClient.invalidateQueries({ queryKey: fleetKeys.seats(busId) })
    } finally {
      setBatchProgress(null)
    }
  }

  const seats = seatsQuery.data ?? []

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild className="-ml-2">
        <Link to="/admin/buses">
          <ArrowLeft />
          <span>{t('admin:seats.backToBuses')}</span>
        </Link>
      </Button>

      <PageHeader
        title={t('admin:seats.title')}
        description={
          bus
            ? t('admin:seats.subtitle', {
                plate: bus.plate_number,
                operator: bus.operator_name,
              })
            : busId
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>{t('admin:seats.previewTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            {seatsQuery.isLoading ? (
              <Skeleton className="h-64 w-full rounded-lg" />
            ) : seats.length === 0 ? (
              <EmptyState
                title={t('admin:seats.emptyTitle')}
                description={t('admin:seats.emptyDescription')}
              />
            ) : (
              <SeatMap seats={seats} selectedSeat={null} onSelect={() => undefined} />
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('admin:seats.batchTitle')}</CardTitle>
              <CardDescription>{t('admin:seats.batchDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {batchError ? (
                <Alert variant="danger">
                  <AlertCircle />
                  <AlertDescription>{batchError}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="batch-rows">{t('admin:seats.rowCount')}</Label>
                <Input
                  id="batch-rows"
                  type="number"
                  min={1}
                  max={20}
                  value={batchRows}
                  onChange={(e) => setBatchRows(Number(e.target.value) || 1)}
                  disabled={Boolean(batchProgress)}
                  className="tabular-nums"
                />
              </div>

              <Button
                className="w-full"
                disabled={Boolean(batchProgress)}
                onClick={() => void handleBatchGenerate()}
              >
                {batchProgress
                  ? t('admin:seats.generating', {
                      done: batchProgress.done,
                      total: batchProgress.total,
                    })
                  : t('admin:seats.generateAction', {
                      count: Math.max(1, Math.min(20, Math.floor(batchRows))) * 4,
                    })}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('admin:seats.singleTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit((values) => addSeatMutation.mutate(values))}
                className="space-y-3"
                noValidate
              >
                {singleError ? (
                  <Alert variant="danger">
                    <AlertCircle />
                    <AlertDescription>{singleError}</AlertDescription>
                  </Alert>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="seat-num">{t('admin:seats.seatNumber')}</Label>
                  <Input
                    id="seat-num"
                    placeholder={t('admin:seats.seatPlaceholder')}
                    className="font-mono uppercase"
                    {...register('seat_number')}
                  />
                  {errors.seat_number?.message ? (
                    <p className="text-xs text-destructive">
                      {t(errors.seat_number.message)}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-sm">
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      {...register('is_window')}
                    />
                    <span>{t('admin:seats.isWindow')}</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      {...register('is_aisle')}
                    />
                    <span>{t('admin:seats.isAisle')}</span>
                  </label>
                </div>

                <Button
                  type="submit"
                  variant="outline"
                  className="w-full"
                  disabled={addSeatMutation.isPending}
                >
                  <Plus />
                  <span>{t('admin:seats.addSeat')}</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

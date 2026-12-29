import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { QrScanner } from '@/features/staff/components/QrScanner'
import { boardSchema, type BoardFormValues } from '@/features/staff/schemas'
import { staffApi, staffKeys } from '@/features/staff/staff-api'
import { getApiErrorMessage } from '@/lib/errors'
import { shortId } from '@/lib/format'
import type { Booking } from '@/types/api'

type BoardResult =
  | { ok: true; booking: Booking }
  | { ok: false; bookingId: string; message: string }

export function BoardPassengerPage() {
  const { t } = useTranslation(['staff', 'errors'])
  const queryClient = useQueryClient()
  const [result, setResult] = useState<BoardResult | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BoardFormValues>({
    resolver: zodResolver(boardSchema),
    defaultValues: { booking_id: '' },
  })

  const mutation = useMutation({
    mutationFn: (bookingId: string) => staffApi.boardPassenger(bookingId),
    onSuccess: (booking) => {
      setResult({ ok: true, booking })
      reset({ booking_id: '' })
      void queryClient.invalidateQueries({ queryKey: staffKeys.all })
    },
    onError: (err, bookingId) => {
      setResult({
        ok: false,
        bookingId,
        message: getApiErrorMessage(err, t),
      })
    },
  })

  const handleScan = useCallback(
    (decodedText: string) => {
      if (mutation.isPending) return
      mutation.mutate(decodedText.trim())
    },
    [mutation],
  )

  const onSubmit = (values: BoardFormValues) => {
    mutation.mutate(values.booking_id.trim())
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('staff:boardTitle')}
        description={t('staff:boardSubtitle')}
      />

      {result ? (
        <Alert variant={result.ok ? 'confirmed' : 'danger'}>
          {result.ok ? <CheckCircle2 /> : <AlertCircle />}
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <AlertTitle>
                {result.ok
                  ? t('staff:boardSuccessTitle')
                  : t('staff:boardFailureTitle')}
              </AlertTitle>
              <AlertDescription>
                {result.ok ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span className="font-mono font-medium">
                      {result.booking.seat_number}
                    </span>
                    <span className="font-mono text-xs">
                      #{shortId(result.booking.id)}
                    </span>
                    <StatusBadge status={result.booking.status} />
                  </span>
                ) : (
                  result.message
                )}
              </AlertDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setResult(null)}
            >
              {t('staff:scanNext')}
            </Button>
          </div>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{t('staff:cameraTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <QrScanner onScan={handleScan} disabled={mutation.isPending} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('staff:manualTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="board-booking-id">{t('staff:bookingIdLabel')}</Label>
              <Input
                id="board-booking-id"
                type="text"
                placeholder={t('staff:bookingIdPlaceholder')}
                className="font-mono text-xs"
                aria-invalid={Boolean(errors.booking_id)}
                {...register('booking_id')}
              />
              {errors.booking_id?.message ? (
                <p className="text-xs text-destructive">{t(errors.booking_id.message)}</p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? t('staff:boarding') : t('staff:boardSubmit')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

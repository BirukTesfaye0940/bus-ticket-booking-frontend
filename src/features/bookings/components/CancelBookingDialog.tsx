import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, AlertTriangle } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { bookingsApi, bookingsKeys } from '@/features/bookings/bookings-api'
import { getApiErrorMessage } from '@/lib/errors'
import type { Booking } from '@/types/api'

interface CancelBookingDialogProps {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCancelled?: (updated: Booking) => void
}

export function CancelBookingDialog({
  booking,
  open,
  onOpenChange,
  onCancelled,
}: CancelBookingDialogProps) {
  const { t } = useTranslation(['passenger', 'errors'])
  const queryClient = useQueryClient()
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () => bookingsApi.cancel(booking!.id),
    onSuccess: (updated) => {
      setError(null)
      toast.success(t('passenger:cancelSuccess'))
      void queryClient.invalidateQueries({ queryKey: bookingsKeys.all })
      onOpenChange(false)
      onCancelled?.(updated)
    },
    onError: (err) => {
      setError(getApiErrorMessage(err, t))
    },
  })

  if (!booking) return null

  const isConfirmed = booking.status.toUpperCase() === 'CONFIRMED'

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!mutation.isPending) {
          setError(null)
          onOpenChange(next)
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('passenger:cancelDialogTitle')}</DialogTitle>
          <DialogDescription>
            {t('passenger:cancelDialogDescription', { seat: booking.seat_number })}
          </DialogDescription>
        </DialogHeader>

        {isConfirmed ? (
          <Alert variant="pending">
            <AlertTriangle />
            <AlertDescription>{t('passenger:cancelNotice')}</AlertDescription>
          </Alert>
        ) : null}

        {error ? (
          <Alert variant="danger">
            <AlertCircle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={mutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            {t('passenger:keepBooking')}
          </Button>
          <Button
            variant="destructive"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {mutation.isPending
              ? t('passenger:cancelling')
              : t('passenger:confirmCancel')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

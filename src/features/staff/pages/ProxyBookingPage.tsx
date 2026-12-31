import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/features/auth/useAuth'
import { SeatMap } from '@/features/fleet/components/SeatMap'
import { fleetApi } from '@/features/fleet/fleet-api'
import { fleetKeys, useFleetCatalog } from '@/features/fleet/useFleetCatalog'
import {
  proxyBookingSchema,
  type ProxyBookingFormValues,
} from '@/features/staff/schemas'
import { staffApi, staffKeys } from '@/features/staff/staff-api'
import { getApiErrorMessage } from '@/lib/errors'
import { formatCurrency, formatDate, formatTime, shortId } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'
import type { Booking } from '@/types/api'

interface IssuedTicket {
  booking: Booking
  passengerName: string
}

export function ProxyBookingPage() {
  const { t, i18n } = useTranslation(['staff', 'errors'])
  const { user } = useAuth()
  const companyId = user?.role === 'ROLE_SUPER_ADMIN' ? undefined : user?.company_id
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'
  const queryClient = useQueryClient()
  const { schedules, scheduleMap } = useFleetCatalog(100, companyId)

  const [issued, setIssued] = useState<IssuedTicket | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProxyBookingFormValues>({
    resolver: zodResolver(proxyBookingSchema),
    defaultValues: {
      schedule_id: '',
      seat_number: '',
      passenger_name: '',
      passenger_phone: '',
    },
  })

  const selectedScheduleId = useWatch({ control, name: 'schedule_id' })
  const selectedSeat = useWatch({ control, name: 'seat_number' })
  const selectedSchedule = selectedScheduleId
    ? scheduleMap.get(selectedScheduleId)
    : undefined

  const seatsQuery = useQuery({
    queryKey: fleetKeys.seats(selectedSchedule?.bus_id ?? ''),
    queryFn: () => fleetApi.listBusSeats(selectedSchedule!.bus_id),
    enabled: Boolean(selectedSchedule?.bus_id),
  })

  const seats = seatsQuery.data ?? []

  const mutation = useMutation({
    mutationFn: (values: ProxyBookingFormValues) =>
      staffApi.proxyBooking({
        schedule_id: values.schedule_id,
        seat_number: values.seat_number.trim().toUpperCase(),
        passenger_name: values.passenger_name.trim(),
        passenger_phone: values.passenger_phone.trim(),
        price: selectedSchedule!.price,
      }),
    onSuccess: (booking, values) => {
      setSubmitError(null)
      setIssued({ booking, passengerName: values.passenger_name.trim() })
      void queryClient.invalidateQueries({
        queryKey: staffKeys.manifest(values.schedule_id),
      })
    },
    onError: (err) => {
      setSubmitError(getApiErrorMessage(err, t))
    },
  })

  const onSubmit = (values: ProxyBookingFormValues) => {
    if (!selectedSchedule) return
    setSubmitError(null)
    mutation.mutate(values)
  }

  if (issued) {
    return (
      <div className="space-y-5">
        <PageHeader title={t('staff:proxyTitle')} />
        <Alert variant="confirmed">
          <CheckCircle2 />
          <div className="space-y-1">
            <AlertTitle>{t('staff:proxySuccessTitle')}</AlertTitle>
            <AlertDescription>
              {t('staff:proxySuccessDescription', {
                seat: issued.booking.seat_number,
                name: issued.passengerName,
              })}
            </AlertDescription>
          </div>
        </Alert>

        <Card>
          <CardContent className="divide-y divide-border p-0 text-sm">
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-muted-foreground">{t('staff:bookingIdLabel')}</span>
              <span className="font-mono font-medium text-foreground">
                #{shortId(issued.booking.id)}
              </span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-muted-foreground">{t('staff:seatLabel')}</span>
              <span className="font-mono font-semibold text-foreground">
                {issued.booking.seat_number}
              </span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <span className="text-muted-foreground">
                {t('staff:officialPriceLabel')}
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatCurrency(issued.booking.price, lang)}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            onClick={() => {
              setIssued(null)
              reset({
                schedule_id: issued.booking.schedule_id,
                seat_number: '',
                passenger_name: '',
                passenger_phone: '',
              })
            }}
          >
            {t('staff:sellAnother')}
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/staff/manifest/${issued.booking.schedule_id}`}>
              {t('staff:openManifest')}
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={t('staff:proxyTitle')}
        description={t('staff:proxySubtitle')}
      />

      <Card>
        <CardContent className="p-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {submitError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="proxy-schedule">{t('staff:scheduleLabel')}</Label>
              <Controller
                control={control}
                name="schedule_id"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value)
                      setValue('seat_number', '')
                    }}
                  >
                    <SelectTrigger id="proxy-schedule">
                      <SelectValue placeholder={t('staff:schedulePlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {schedules.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.route
                            ? `${s.route.origin} → ${s.route.destination}`
                            : shortId(s.id)}{' '}
                          · {formatDate(s.departure_time, lang)}{' '}
                          {formatTime(s.departure_time)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.schedule_id?.message ? (
                <p className="text-xs text-destructive">
                  {t(errors.schedule_id.message)}
                </p>
              ) : null}
            </div>

            {selectedSchedule ? (
              <div className="space-y-2">
                <Label>{t('staff:seatLabel')}</Label>
                {seats.length > 0 ? (
                  <SeatMap
                    seats={seats}
                    selectedSeat={selectedSeat || null}
                    onSelect={(seat) =>
                      setValue('seat_number', seat, { shouldValidate: true })
                    }
                    disabled={mutation.isPending}
                  />
                ) : (
                  <Input
                    placeholder={t('staff:manualSeatPlaceholder')}
                    className="max-w-36 font-mono uppercase"
                    aria-invalid={Boolean(errors.seat_number)}
                    {...register('seat_number')}
                  />
                )}
                {errors.seat_number?.message ? (
                  <p className="text-xs text-destructive">
                    {t(errors.seat_number.message)}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="proxy-name">{t('staff:passengerNameLabel')}</Label>
              <Input
                id="proxy-name"
                type="text"
                placeholder={t('staff:passengerNamePlaceholder')}
                aria-invalid={Boolean(errors.passenger_name)}
                {...register('passenger_name')}
              />
              {errors.passenger_name?.message ? (
                <p className="text-xs text-destructive">
                  {t(errors.passenger_name.message)}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proxy-phone">{t('staff:passengerPhoneLabel')}</Label>
              <Input
                id="proxy-phone"
                type="tel"
                placeholder={t('staff:passengerPhonePlaceholder')}
                className="tabular-nums"
                aria-invalid={Boolean(errors.passenger_phone)}
                {...register('passenger_phone')}
              />
              {errors.passenger_phone?.message ? (
                <p className="text-xs text-destructive">
                  {t(errors.passenger_phone.message)}
                </p>
              ) : null}
            </div>

            {selectedSchedule ? (
              <div className="flex items-center justify-between rounded-md border border-border bg-muted/50 px-4 py-3 text-sm">
                <span className="text-muted-foreground">
                  {t('staff:officialPriceLabel')}
                </span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(selectedSchedule.price, lang)}
                </span>
              </div>
            ) : null}

            <Button
              type="submit"
              className="w-full"
              disabled={!selectedSchedule || mutation.isPending}
            >
              {mutation.isPending
                ? t('staff:issuingTicket')
                : t('staff:issueTicket')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

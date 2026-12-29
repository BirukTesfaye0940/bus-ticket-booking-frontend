import { z } from 'zod'

export const boardSchema = z.object({
  booking_id: z.string().trim().min(1, 'staff:validation.bookingIdRequired'),
})

export type BoardFormValues = z.infer<typeof boardSchema>

export const proxyBookingSchema = z.object({
  schedule_id: z.string().trim().min(1, 'staff:validation.scheduleRequired'),
  seat_number: z.string().trim().min(1, 'staff:validation.seatRequired'),
  passenger_name: z.string().trim().min(2, 'staff:validation.nameMin'),
  passenger_phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{9,15}$/, 'staff:validation.phoneInvalid'),
})

export type ProxyBookingFormValues = z.infer<typeof proxyBookingSchema>

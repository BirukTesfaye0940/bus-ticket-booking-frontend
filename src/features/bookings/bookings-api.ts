import { api } from '@/lib/api'
import type { Booking, InitiateBookingPayload } from '@/types/api'

interface ListBookingsResponse {
  bookings?: Booking[]
}

export const bookingsKeys = {
  all: ['bookings'] as const,
  mine: (limit: number, offset: number) => [...bookingsKeys.all, 'mine', limit, offset] as const,
}

export const bookingsApi = {
  initiate: (payload: InitiateBookingPayload) =>
    api.post<Booking>('/bookings', payload),

  listMine: async (limit = 20, offset = 0): Promise<Booking[]> => {
    const resp = await api.get<ListBookingsResponse>('/bookings', {
      params: { limit, offset },
    })
    return resp.bookings ?? []
  },

  cancel: (bookingId: string) =>
    api.post<Booking>(`/bookings/${bookingId}/cancel`),
}

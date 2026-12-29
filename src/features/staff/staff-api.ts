import { api } from '@/lib/api'
import type {
  BoardingManifest,
  Booking,
  ManifestPassenger,
  ProxyBookingPayload,
} from '@/types/api'

interface RawBoardingManifest {
  schedule_id: string
  passengers?: ManifestPassenger[]
}

export const staffKeys = {
  all: ['staff'] as const,
  manifest: (scheduleId: string) => [...staffKeys.all, 'manifest', scheduleId] as const,
}

export const staffApi = {
  getManifest: async (scheduleId: string): Promise<BoardingManifest> => {
    const resp = await api.get<RawBoardingManifest>(`/bookings/manifest/${scheduleId}`)
    return {
      schedule_id: resp.schedule_id || scheduleId,
      passengers: resp.passengers ?? [],
    }
  },

  boardPassenger: (bookingId: string) =>
    api.post<Booking>('/bookings/board', { booking_id: bookingId }),

  proxyBooking: (payload: ProxyBookingPayload) =>
    api.post<Booking>('/bookings/proxy', payload),
}

import { api } from '@/lib/api'
import type {
  AppNotification,
  BookingMetrics,
  Bus,
  CreateBusPayload,
  CreateRoutePayload,
  CreateSchedulePayload,
  CreateSeatLayoutPayload,
  FleetMetrics,
  RegisterPayload,
  Route,
  Schedule,
  SeatLayout,
  UserResponse,
} from '@/types/api'

interface ListFailedNotificationsResponse {
  notifications?: AppNotification[]
}

export const adminKeys = {
  all: ['admin'] as const,
  fleetMetrics: () => [...adminKeys.all, 'fleet-metrics'] as const,
  bookingMetrics: () => [...adminKeys.all, 'booking-metrics'] as const,
  failedNotifications: (limit: number, offset: number) =>
    [...adminKeys.all, 'failed-notifications', limit, offset] as const,
}

export const adminApi = {
  getFleetMetrics: async (): Promise<FleetMetrics> => {
    const resp = await api.get<Partial<FleetMetrics>>('/fleet/metrics')
    return {
      total_buses: resp.total_buses ?? 0,
      total_routes: resp.total_routes ?? 0,
      active_schedules: resp.active_schedules ?? 0,
    }
  },

  getBookingMetrics: async (): Promise<BookingMetrics> => {
    const resp = await api.get<Partial<BookingMetrics>>('/bookings/metrics')
    return {
      total_revenue: resp.total_revenue ?? 0,
      total_bookings: resp.total_bookings ?? 0,
      confirmed_bookings: resp.confirmed_bookings ?? 0,
      boarded_passengers: resp.boarded_passengers ?? 0,
    }
  },

  createBus: (payload: CreateBusPayload) => api.post<Bus>('/fleet/buses', payload),

  createBusSeat: (busId: string, payload: CreateSeatLayoutPayload) =>
    api.post<SeatLayout>(`/fleet/buses/${busId}/seats`, payload),

  createRoute: (payload: CreateRoutePayload) => api.post<Route>('/fleet/routes', payload),

  createSchedule: (payload: CreateSchedulePayload) =>
    api.post<Schedule>('/fleet/schedules', payload),

  createStaff: (payload: RegisterPayload) =>
    api.post<UserResponse>('/auth/admin/staff', payload),

  listFailedNotifications: async (
    limit = 20,
    offset = 0,
  ): Promise<AppNotification[]> => {
    const resp = await api.get<ListFailedNotificationsResponse>(
      '/admin/notifications/failed',
      { params: { limit, offset } },
    )
    return resp.notifications ?? []
  },

  retryNotification: (id: string) =>
    api.post<AppNotification>(`/admin/notifications/${id}/retry`),
}

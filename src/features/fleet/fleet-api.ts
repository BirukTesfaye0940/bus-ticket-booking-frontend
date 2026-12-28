import { api } from '@/lib/api'
import type { Bus, Route, Schedule, SeatLayout } from '@/types/api'

interface ListBusesResponse {
  buses?: Bus[]
}

interface ListRoutesResponse {
  routes?: Route[]
}

interface ListSchedulesResponse {
  schedules?: Schedule[]
}

interface ListBusSeatsResponse {
  seats?: SeatLayout[]
}

export const fleetApi = {
  listBuses: async (limit = 50, offset = 0): Promise<Bus[]> => {
    const resp = await api.get<ListBusesResponse>('/fleet/buses', {
      auth: false,
      params: { limit, offset },
    })
    return resp.buses ?? []
  },

  listRoutes: async (limit = 50, offset = 0): Promise<Route[]> => {
    const resp = await api.get<ListRoutesResponse>('/fleet/routes', {
      auth: false,
      params: { limit, offset },
    })
    return resp.routes ?? []
  },

  listSchedules: async (limit = 50, offset = 0): Promise<Schedule[]> => {
    const resp = await api.get<ListSchedulesResponse>('/fleet/schedules', {
      auth: false,
      params: { limit, offset },
    })
    return resp.schedules ?? []
  },

  listBusSeats: async (busId: string): Promise<SeatLayout[]> => {
    const resp = await api.get<ListBusSeatsResponse>(`/fleet/buses/${busId}/seats`, {
      auth: false,
    })
    return resp.seats ?? []
  },
}

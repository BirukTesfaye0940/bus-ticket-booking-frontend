import { api } from '@/lib/api'
import type { AppNotification } from '@/types/api'

interface ListNotificationsResponse {
  notifications?: AppNotification[]
}

export const notificationsKeys = {
  all: ['notifications'] as const,
  mine: (limit: number, offset: number) =>
    [...notificationsKeys.all, 'mine', limit, offset] as const,
}

export const notificationsApi = {
  listMine: async (limit = 20, offset = 0): Promise<AppNotification[]> => {
    const resp = await api.get<ListNotificationsResponse>('/notifications', {
      params: { limit, offset },
    })
    return resp.notifications ?? []
  },
}

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { fleetApi } from '@/features/fleet/fleet-api'
import type { Bus, Route, Schedule } from '@/types/api'

export interface EnrichedSchedule extends Schedule {
  route?: Route
  bus?: Bus
}

export const fleetKeys = {
  all: ['fleet'] as const,
  buses: (limit: number, offset: number, companyId?: string) =>
    [...fleetKeys.all, 'buses', limit, offset, companyId ?? 'all'] as const,
  routes: (limit: number, offset: number, companyId?: string) =>
    [...fleetKeys.all, 'routes', limit, offset, companyId ?? 'all'] as const,
  schedules: (limit: number, offset: number, companyId?: string) =>
    [...fleetKeys.all, 'schedules', limit, offset, companyId ?? 'all'] as const,
  seats: (busId: string) => [...fleetKeys.all, 'seats', busId] as const,
}

export function useFleetCatalog(limit = 100, companyId?: string) {
  const busesQuery = useQuery({
    queryKey: fleetKeys.buses(limit, 0, companyId),
    queryFn: () => fleetApi.listBuses(limit, 0, companyId),
  })

  const routesQuery = useQuery({
    queryKey: fleetKeys.routes(limit, 0, companyId),
    queryFn: () => fleetApi.listRoutes(limit, 0, companyId),
  })

  const schedulesQuery = useQuery({
    queryKey: fleetKeys.schedules(limit, 0, companyId),
    queryFn: () => fleetApi.listSchedules(limit, 0, companyId),
  })

  const catalog = useMemo(() => {
    const buses = busesQuery.data ?? []
    const routes = routesQuery.data ?? []
    const schedules = schedulesQuery.data ?? []

    const busMap = new Map<string, Bus>(buses.map((b) => [b.id, b]))
    const routeMap = new Map<string, Route>(routes.map((r) => [r.id, r]))

    const enrichedSchedules: EnrichedSchedule[] = schedules.map((s) => ({
      ...s,
      route: routeMap.get(s.route_id),
      bus: busMap.get(s.bus_id),
    }))

    const scheduleMap = new Map<string, EnrichedSchedule>(
      enrichedSchedules.map((s) => [s.id, s]),
    )

    const origins = Array.from(new Set(routes.map((r) => r.origin))).sort()
    const destinations = Array.from(new Set(routes.map((r) => r.destination))).sort()
    const operators = Array.from(
      new Set(
        buses
          .map((b) => b.operator_name)
          .concat(schedules.map((s) => s.operator_name ?? ''))
          .filter(Boolean),
      ),
    ).sort()

    return {
      buses,
      routes,
      schedules: enrichedSchedules,
      busMap,
      routeMap,
      scheduleMap,
      origins,
      destinations,
      operators,
    }
  }, [busesQuery.data, routesQuery.data, schedulesQuery.data])

  return {
    ...catalog,
    isLoading: busesQuery.isLoading || routesQuery.isLoading || schedulesQuery.isLoading,
    isError: busesQuery.isError || routesQuery.isError || schedulesQuery.isError,
    error: schedulesQuery.error ?? routesQuery.error ?? busesQuery.error,
    refetch: () => {
      void busesQuery.refetch()
      void routesQuery.refetch()
      void schedulesQuery.refetch()
    },
  }
}

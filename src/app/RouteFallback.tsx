import { Skeleton } from '@/components/ui/skeleton'

export function RouteFallback() {
  return (
    <div className="space-y-4 py-4">
      <Skeleton className="h-7 w-44" />
      <Skeleton className="h-28 w-full rounded-lg" />
      <Skeleton className="h-28 w-full rounded-lg" />
    </div>
  )
}


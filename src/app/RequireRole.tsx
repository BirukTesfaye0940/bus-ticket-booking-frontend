import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { Skeleton } from '@/components/ui/skeleton'
import { hasRole } from '@/features/auth/auth-utils'
import { ForbiddenView } from '@/features/auth/components/ForbiddenView'
import { useAuth } from '@/features/auth/useAuth'
import type { UserRole } from '@/types/api'

interface RequireRoleProps {
  allowed: readonly UserRole[]
  children: ReactNode
}

export function RequireRole({ allowed, children }: RequireRoleProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="space-y-4 py-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!hasRole(user, allowed)) {
    return <ForbiddenView />
  }

  return <>{children}</>
}

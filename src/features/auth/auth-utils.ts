import { ADMIN_ROLES, STAFF_ROLES, type User, type UserRole } from '@/types/api'

export function hasRole(user: User | null, allowedRoles: readonly UserRole[]): boolean {
  if (!user?.role) return false
  return allowedRoles.includes(user.role)
}

export function canAccessStaff(user: User | null): boolean {
  return hasRole(user, STAFF_ROLES)
}

export function canAccessAdmin(user: User | null): boolean {
  return hasRole(user, ADMIN_ROLES)
}

export function isEmailVerified(user: User | null): boolean {
  // Backend protojson uses EmitUnpopulated: false, so false is omitted (undefined).
  return Boolean(user?.email_verified)
}

export function getDefaultRouteForRole(role?: UserRole): string {
  switch (role) {
    case 'ROLE_SUPER_ADMIN':
    case 'ROLE_BUS_WORKER_ADMIN':
      return '/admin'
    case 'ROLE_STAFF':
      return '/staff'
    default:
      return '/'
  }
}

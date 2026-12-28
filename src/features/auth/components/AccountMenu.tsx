import {
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MailCheck,
  User as UserIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'

import {
  canAccessAdmin,
  canAccessStaff,
  isEmailVerified,
} from '@/features/auth/auth-utils'
import { useAuth } from '@/features/auth/useAuth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function AccountMenu() {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const { t } = useTranslation(['common', 'auth'])
  const navigate = useNavigate()

  if (isLoading) {
    return <div className="h-8 w-20 animate-pulse rounded-md bg-muted" />
  }

  if (!isAuthenticated || !user) {
    return (
      <Button variant="outline" size="sm" asChild>
        <Link to="/login">{t('common:nav.signIn')}</Link>
      </Button>
    )
  }

  const verified = isEmailVerified(user)
  const roleLabel = t(`common:roles.${user.role ?? 'ROLE_UNSPECIFIED'}`, {
    defaultValue: t('common:roles.ROLE_UNSPECIFIED'),
  })

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="max-w-44 gap-1.5">
          <UserIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">{user.full_name || user.email}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-1 py-2">
          <div className="truncate text-sm font-medium text-foreground">
            {user.full_name}
          </div>
          <div className="truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </div>
          <div className="pt-1">
            <Badge variant="neutral">{roleLabel}</Badge>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/account">
            <UserIcon />
            <span>{t('common:nav.account')}</span>
          </Link>
        </DropdownMenuItem>
        {!verified ? (
          <DropdownMenuItem asChild>
            <Link to="/verify-email">
              <MailCheck />
              <span>{t('auth:verifyNow')}</span>
            </Link>
          </DropdownMenuItem>
        ) : null}
        {canAccessStaff(user) ? (
          <DropdownMenuItem asChild>
            <Link to="/staff">
              <ClipboardList />
              <span>{t('common:nav.staffPortal')}</span>
            </Link>
          </DropdownMenuItem>
        ) : null}
        {canAccessAdmin(user) ? (
          <DropdownMenuItem asChild>
            <Link to="/admin">
              <LayoutDashboard />
              <span>{t('common:nav.adminConsole')}</span>
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={handleLogout}
          className="text-destructive focus:bg-status-danger-bg focus:text-destructive"
        >
          <LogOut />
          <span>{t('common:nav.signOut')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

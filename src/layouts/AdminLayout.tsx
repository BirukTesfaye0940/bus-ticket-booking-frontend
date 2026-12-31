import {
  Bell,
  Building2,
  Bus,
  CalendarClock,
  LayoutDashboard,
  Map as MapIcon,
  Users,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router-dom'

import { BrandMark } from '@/components/shared/BrandMark'
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher'
import { AccountMenu } from '@/features/auth/components/AccountMenu'
import { useAuth } from '@/features/auth/useAuth'
import { cn } from '@/lib/utils'

const SUPER_ADMIN_NAV = [
  { to: '/admin', key: 'overview', icon: LayoutDashboard, end: true, defaultLabel: 'Overview' },
  { to: '/admin/companies', key: 'companies', icon: Building2, end: false, defaultLabel: 'Companies' },
  { to: '/admin/notifications', key: 'notifications', icon: Bell, end: false, defaultLabel: 'Notifications' },
] as const

const OPERATOR_ADMIN_NAV = [
  { to: '/admin', key: 'overview', icon: LayoutDashboard, end: true, defaultLabel: 'Overview' },
  { to: '/admin/buses', key: 'buses', icon: Bus, end: false, defaultLabel: 'Buses' },
  { to: '/admin/routes', key: 'routes', icon: MapIcon, end: false, defaultLabel: 'Routes' },
  { to: '/admin/schedules', key: 'schedules', icon: CalendarClock, end: false, defaultLabel: 'Schedules' },
  { to: '/admin/staff', key: 'staff', icon: Users, end: false, defaultLabel: 'Staff' },
  { to: '/admin/notifications', key: 'notifications', icon: Bell, end: false, defaultLabel: 'Notifications' },
] as const

export function AdminLayout() {
  const { t } = useTranslation(['admin', 'common'])
  const { user } = useAuth()
  const navItems =
    user?.role === 'ROLE_SUPER_ADMIN' ? SUPER_ADMIN_NAV : OPERATOR_ADMIN_NAV

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-14 items-center gap-2 border-b border-border px-5">
          <BrandMark to="/admin" />
        </div>
        <nav aria-label={t('admin:title')} className="flex flex-1 flex-col gap-1 p-3">
          {navItems.map(({ to, key, icon: Icon, end, defaultLabel }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">
                {t(`admin:nav.${key}`, { defaultValue: defaultLabel })}
              </span>
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <LanguageSwitcher />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <BrandMark to="/admin" />
            </div>
            <span className="hidden text-sm font-medium text-muted-foreground md:inline">
              {t('admin:title')}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="md:hidden">
              <LanguageSwitcher />
            </div>
            <AccountMenu />
          </div>
        </header>

        <nav
          aria-label={t('admin:title')}
          className="flex gap-1 overflow-x-auto border-b border-border bg-card px-4 py-2 md:hidden"
        >
          {navItems.map(({ to, key, icon: Icon, end, defaultLabel }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-primary-soft text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{t(`admin:nav.${key}`, { defaultValue: defaultLabel })}</span>
            </NavLink>
          ))}
        </nav>

        <main className="w-full max-w-6xl flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

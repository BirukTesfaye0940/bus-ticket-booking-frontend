import { Banknote, ClipboardList, QrCode } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router-dom'

import { BrandMark } from '@/components/shared/BrandMark'
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher'
import { AccountMenu } from '@/features/auth/components/AccountMenu'
import { cn } from '@/lib/utils'

const STAFF_NAV = [
  { to: '/staff', key: 'manifest', icon: ClipboardList, end: true },
  { to: '/staff/board', key: 'board', icon: QrCode, end: false },
  { to: '/staff/proxy', key: 'proxy', icon: Banknote, end: false },
] as const

export function StaffLayout() {
  const { t } = useTranslation(['staff', 'common'])

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5">
            <BrandMark to="/staff" />
            <span className="text-xs font-medium text-muted-foreground">
              {t('staff:title')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-5 pb-24">
        <Outlet />
      </main>

      <nav
        aria-label={t('staff:title')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card"
      >
        <div className="mx-auto grid h-16 max-w-2xl grid-cols-3">
          {STAFF_NAV.map(({ to, key, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground',
                )
              }
            >
              <Icon className="size-4" />
              <span>{t(`staff:nav.${key}`)}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

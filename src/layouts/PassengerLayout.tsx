import { Bell, Search, Ticket } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet } from 'react-router-dom'

import { BrandMark } from '@/components/shared/BrandMark'
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher'
import { AccountMenu } from '@/features/auth/components/AccountMenu'
import { VerifyEmailBanner } from '@/features/auth/components/VerifyEmailBanner'
import { cn } from '@/lib/utils'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    'text-sm font-medium transition-colors whitespace-nowrap',
    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
  )
}

const MOBILE_NAV = [
  { to: '/', key: 'trips', icon: Search, end: true },
  { to: '/bookings', key: 'myTickets', icon: Ticket, end: false },
  { to: '/notifications', key: 'notifications', icon: Bell, end: false },
] as const

export function PassengerLayout() {
  const { t } = useTranslation('common')

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <BrandMark to="/" />
            <nav aria-label="Primary" className="hidden items-center gap-5 sm:flex">
              <NavLink to="/" end className={navLinkClass}>
                {t('nav.trips')}
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                {t('nav.myTickets')}
              </NavLink>
              <NavLink to="/notifications" className={navLinkClass}>
                {t('nav.notifications')}
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <AccountMenu />
          </div>
        </div>
      </header>

      <div className="print:hidden">
        <VerifyEmailBanner />
      </div>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 pb-24 sm:px-6 sm:pb-10 print:p-0">
        <Outlet />
      </main>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card sm:hidden print:hidden"
      >
        <div className="grid h-16 grid-cols-3">
          {MOBILE_NAV.map(({ to, key, icon: Icon, end }) => (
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
              <span>{t(`nav.${key}`)}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

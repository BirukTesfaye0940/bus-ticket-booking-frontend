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

export function PassengerLayout() {
  const { t } = useTranslation('common')

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs">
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

      <VerifyEmailBanner />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}

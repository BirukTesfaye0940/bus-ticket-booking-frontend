import { MailWarning, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'

import { isEmailVerified } from '@/features/auth/auth-utils'
import { useAuth } from '@/features/auth/useAuth'

export function VerifyEmailBanner() {
  const { user, isAuthenticated } = useAuth()
  const { t } = useTranslation('auth')
  const location = useLocation()
  const [dismissed, setDismissed] = useState(false)

  if (
    dismissed ||
    !isAuthenticated ||
    !user ||
    isEmailVerified(user) ||
    location.pathname === '/verify-email'
  ) {
    return null
  }

  return (
    <div className="border-b border-status-pending-border bg-status-pending-bg text-status-pending-fg">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 text-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <MailWarning className="size-4 shrink-0" />
          <p className="truncate">{t('unverifiedBanner')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/verify-email"
            className="font-medium underline underline-offset-4 whitespace-nowrap hover:opacity-80"
          >
            {t('verifyNow')}
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={t('dismissBanner')}
            className="cursor-pointer rounded-sm p-0.5 hover:bg-foreground/5"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

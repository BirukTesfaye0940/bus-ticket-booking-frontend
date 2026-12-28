import { ArrowUpRight, LogOut, MailCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'

import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  canAccessAdmin,
  canAccessStaff,
  isEmailVerified,
} from '@/features/auth/auth-utils'
import { useAuth } from '@/features/auth/useAuth'
import { formatDate } from '@/lib/format'
import type { SupportedLanguage } from '@/lib/storage'

export function AccountPage() {
  const { user, logout } = useAuth()
  const { t, i18n } = useTranslation(['auth', 'common'])
  const navigate = useNavigate()
  const lang: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'

  if (!user) return null

  const verified = isEmailVerified(user)
  const roleLabel = t(`common:roles.${user.role ?? 'ROLE_UNSPECIFIED'}`, {
    defaultValue: t('common:roles.ROLE_UNSPECIFIED'),
  })

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title={t('auth:accountTitle')}
        description={t('auth:accountSubtitle')}
        actions={
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut />
            <span>{t('common:nav.signOut')}</span>
          </Button>
        }
      />

      <Card>
        <CardContent className="divide-y divide-border p-0">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <span className="text-sm text-muted-foreground">{t('auth:fullName')}</span>
            <span className="text-sm font-medium text-foreground">{user.full_name}</span>
          </div>

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <span className="text-sm text-muted-foreground">{t('auth:email')}</span>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span className="text-sm font-medium text-foreground">{user.email}</span>
              <Badge variant={verified ? 'confirmed' : 'pending'}>
                {verified ? t('auth:verifiedBadge') : t('auth:unverifiedBadge')}
              </Badge>
            </div>
          </div>

          {user.phone_number ? (
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <span className="text-sm text-muted-foreground">
                {t('auth:phoneNumber')}
              </span>
              <span className="text-sm font-medium text-foreground tabular-nums">
                {user.phone_number}
              </span>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <span className="text-sm text-muted-foreground">{t('auth:role')}</span>
            <Badge variant="neutral">{roleLabel}</Badge>
          </div>

          {user.created_at ? (
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <span className="text-sm text-muted-foreground">
                {t('auth:memberSince')}
              </span>
              <span className="text-sm text-foreground tabular-nums">
                {formatDate(user.created_at, lang)}
              </span>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {!verified ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-sm text-foreground">
              <MailCheck className="size-4 shrink-0 text-status-pending-fg" />
              <span>{t('auth:unverifiedBanner')}</span>
            </div>
            <Button size="sm" asChild>
              <Link to="/verify-email">{t('auth:verifyNow')}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {canAccessStaff(user) || canAccessAdmin(user) ? (
        <Card>
          <CardHeader>
            <CardTitle>{t('auth:workspaceAccess')}</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent className="flex flex-wrap gap-2 py-4">
            {canAccessStaff(user) ? (
              <Button variant="secondary" size="sm" asChild>
                <Link to="/staff">
                  <span>
                    {t('auth:openWorkspace', {
                      workspace: t('common:nav.staffPortal'),
                    })}
                  </span>
                  <ArrowUpRight />
                </Link>
              </Button>
            ) : null}
            {canAccessAdmin(user) ? (
              <Button variant="secondary" size="sm" asChild>
                <Link to="/admin">
                  <span>
                    {t('auth:openWorkspace', {
                      workspace: t('common:nav.adminConsole'),
                    })}
                  </span>
                  <ArrowUpRight />
                </Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  )
}

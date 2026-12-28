import { ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { Button } from '@/components/ui/button'

export function ForbiddenView() {
  const { t } = useTranslation('auth')

  return (
    <EmptyState
      icon={<ShieldAlert className="size-8" />}
      title={t('forbiddenTitle')}
      description={t('forbiddenDescription')}
      action={
        <Button variant="outline" asChild>
          <Link to="/">{t('backHome')}</Link>
        </Button>
      }
    />
  )
}

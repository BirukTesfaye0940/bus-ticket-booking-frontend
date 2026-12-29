import { Compass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { EmptyState } from '@/components/shared/EmptyState'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  const { t } = useTranslation('common')

  return (
    <div className="py-12">
      <EmptyState
        icon={<Compass className="size-8" />}
        title={t('notFound.title')}
        description={t('notFound.description')}
        action={
          <Button variant="outline" size="sm" asChild>
            <Link to="/">{t('notFound.action')}</Link>
          </Button>
        }
      />
    </div>
  )
}


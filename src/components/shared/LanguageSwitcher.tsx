import { useTranslation } from 'react-i18next'

import { changeAppLanguage } from '@/lib/i18n'
import type { SupportedLanguage } from '@/lib/storage'
import { cn } from '@/lib/utils'

interface LanguageSwitcherProps {
  className?: string
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation('common')
  const current: SupportedLanguage = i18n.language === 'am' ? 'am' : 'en'

  return (
    <div
      role="group"
      aria-label={t('language.label')}
      className={cn(
        'inline-flex h-8 items-center rounded-md border border-border bg-muted p-0.5 text-xs font-medium',
        className,
      )}
    >
      {(['en', 'am'] as const).map((lang) => {
        const active = current === lang
        return (
          <button
            key={lang}
            type="button"
            onClick={() => changeAppLanguage(lang)}
            aria-pressed={active}
            className={cn(
              'h-full cursor-pointer rounded-sm px-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
              active
                ? 'bg-card text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t(`language.${lang}`)}
          </button>
        )
      })}
    </div>
  )
}

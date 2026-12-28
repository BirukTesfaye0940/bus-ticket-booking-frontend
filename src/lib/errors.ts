import type { TFunction } from 'i18next'

import { ApiError } from '@/lib/api'

export function getApiErrorMessage(err: unknown, t: TFunction<'errors'>): string {
  if (err instanceof ApiError) {
    const key = String(err.status)
    const translated = t(key, { defaultValue: '' })
    if (translated) return translated
    return err.message || t('generic')
  }
  if (err instanceof TypeError) {
    return t('network')
  }
  return t('generic')
}

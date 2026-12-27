import type { SupportedLanguage } from '@/lib/storage'

/**
 * Formats an ETB amount using tabular-friendly decimals.
 * Backend payment-service charges Stripe in "etb" directly — never convert to USD.
 */
export function formatCurrency(amount: number, lang: SupportedLanguage = 'en'): string {
  const safe = Number.isFinite(amount) ? amount : 0
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)

  return lang === 'am' ? `${formatted} ብር` : `ETB ${formatted}`
}

/**
 * Formats a Gregorian (GC) ISO date string cleanly.
 */
export function formatDate(iso: string, lang: SupportedLanguage = 'en'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(lang === 'am' ? 'am-ET' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    calendar: 'gregory',
  }).format(date)
}

export function formatTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

export function formatDateTime(iso: string, lang: SupportedLanguage = 'en'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${formatDate(iso, lang)}, ${formatTime(iso)}`
}

export function formatDuration(mins: number, lang: SupportedLanguage = 'en'): string {
  const safe = Math.max(0, Math.round(mins))
  const hours = Math.floor(safe / 60)
  const remainder = safe % 60
  if (lang === 'am') {
    if (hours === 0) return `${remainder} ደቂቃ`
    if (remainder === 0) return `${hours} ሰዓት`
    return `${hours} ሰዓት ${remainder} ደቂቃ`
  }
  if (hours === 0) return `${remainder}m`
  if (remainder === 0) return `${hours}h`
  return `${hours}h ${String(remainder).padStart(2, '0')}m`
}

export function shortId(id: string): string {
  return id.length > 8 ? id.slice(0, 8).toUpperCase() : id.toUpperCase()
}

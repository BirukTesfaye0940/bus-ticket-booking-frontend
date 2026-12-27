const TOKEN_KEY = 'wayfare_access_token'
const LANG_KEY = 'wayfare_lang'

export type SupportedLanguage = 'en' | 'am'

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // Ignore storage errors (private browsing, quota exceeded).
  }
}

export function getStoredLanguage(): SupportedLanguage {
  try {
    const value = localStorage.getItem(LANG_KEY)
    return value === 'am' ? 'am' : 'en'
  } catch {
    return 'en'
  }
}

export function setStoredLanguage(lang: SupportedLanguage): void {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    // Ignore storage errors.
  }
}

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { getStoredLanguage, setStoredLanguage, type SupportedLanguage } from '@/lib/storage'

import enAdmin from '@/locales/en/admin.json'
import enAuth from '@/locales/en/auth.json'
import enCommon from '@/locales/en/common.json'
import enErrors from '@/locales/en/errors.json'
import enPassenger from '@/locales/en/passenger.json'
import enStaff from '@/locales/en/staff.json'

import amAdmin from '@/locales/am/admin.json'
import amAuth from '@/locales/am/auth.json'
import amCommon from '@/locales/am/common.json'
import amErrors from '@/locales/am/errors.json'
import amPassenger from '@/locales/am/passenger.json'
import amStaff from '@/locales/am/staff.json'

const initialLanguage = getStoredLanguage()

void i18n.use(initReactI18next).init({
  lng: initialLanguage,
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common', 'auth', 'passenger', 'staff', 'admin', 'errors'],
  resources: {
    en: {
      common: enCommon,
      auth: enAuth,
      passenger: enPassenger,
      staff: enStaff,
      admin: enAdmin,
      errors: enErrors,
    },
    am: {
      common: amCommon,
      auth: amAuth,
      passenger: amPassenger,
      staff: amStaff,
      admin: amAdmin,
      errors: amErrors,
    },
  },
  interpolation: {
    escapeValue: false,
  },
})

document.documentElement.lang = initialLanguage

export function changeAppLanguage(lang: SupportedLanguage): void {
  setStoredLanguage(lang)
  document.documentElement.lang = lang
  void i18n.changeLanguage(lang)
}

export default i18n

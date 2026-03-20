/**
 * Mudeer — i18next initialization
 * Default language: Arabic ('ar') — RTL first
 * Fallback: French ('fr')
 * Language persisted in localStorage key 'mudeer_lang'
 */

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useTranslation } from 'react-i18next'
import ar from './ar'
import fr from './fr'

export const STORAGE_KEY = 'mudeer_lang'
export type SupportedLang = 'ar' | 'fr'

const savedLang =
  (localStorage.getItem(STORAGE_KEY) as SupportedLang | null) ?? 'ar'

i18n.use(initReactI18next).init({
  resources: {
    ar: { translation: ar },
    fr: { translation: fr },
  },
  lng: savedLang,
  fallbackLng: 'fr',
  interpolation: {
    escapeValue: false, // React already handles XSS
  },
  returnNull: false,
})

// Sync HTML dir attribute when language changes
i18n.on('languageChanged', (lng) => {
  const dir = lng === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.setAttribute('lang', lng)
  document.documentElement.setAttribute('dir', dir)
  localStorage.setItem(STORAGE_KEY, lng)
})

// Set initial dir / lang on the <html> element
document.documentElement.setAttribute('lang', savedLang)
document.documentElement.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr')

export default i18n

/**
 * Typed alias for useTranslation().
 * Usage: const { t, i18n } = useT()
 */
export function useT() {
  return useTranslation()
}

/**
 * Switch the app language and persist the choice.
 */
export function switchLang(lang: SupportedLang) {
  i18n.changeLanguage(lang)
}

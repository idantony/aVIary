import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import nl from './nl.json'
import ru from './ru.json'
import zhCN from './zh-CN.json'

export type Lang = 'en' | 'nl' | 'ru' | 'zh-CN'

/** The Windows language decides unless the user picked one in Settings. */
export function systemLanguage(): Lang {
  const code = navigator.language.split('-')[0].toLowerCase()
  if (code === 'ru') return 'ru'
  if (code === 'zh') return 'zh-CN'
  return code === 'nl' ? 'nl' : 'en'
}

export function resolveLanguage(saved: string | null | undefined): Lang {
  return saved === 'zh-CN' || saved === 'nl' || saved === 'ru' || saved === 'en' ? saved : systemLanguage()
}

document.documentElement.lang = systemLanguage()

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, nl: { translation: nl }, ru: { translation: ru }, 'zh-CN': { translation: zhCN } },
  lng: systemLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
})

export function setLanguage(lang: Lang) {
  void i18n.changeLanguage(lang)
  document.documentElement.lang = lang
}

export default i18n

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import nl from './nl.json'
import ru from './ru.json'
import de from './de.json'
import es from './es.json'
import fr from './fr.json'
import pt from './pt.json'
import pl from './pl.json'
import zhCN from './zh-CN.json'
import ja from './ja.json'

// de, es, fr, pt, pl, zh and ja are AI-generated machine translations; no
// native speaker has reviewed them. See README.md in this folder.
export const LANGS = ['en', 'nl', 'ru', 'de', 'es', 'fr', 'pt', 'pl', 'zh-CN', 'ja'] as const
export type Lang = (typeof LANGS)[number]

export function isLang(saved: string | null | undefined): saved is Lang {
  return typeof saved === 'string' && (LANGS as readonly string[]).includes(saved)
}

/** The Windows language decides unless the user picked one in Settings. */
export function systemLanguage(): Lang {
  const tag = navigator.language.toLowerCase()
  if (tag.startsWith('zh')) return 'zh-CN'
  return LANGS.find((code) => tag.startsWith(code)) ?? 'en'
}

export function resolveLanguage(saved: string | null | undefined): Lang {
  if (saved === 'zh' || saved === 'zh-Hans') return 'zh-CN'
  return isLang(saved) ? saved : systemLanguage()
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    nl: { translation: nl },
    ru: { translation: ru },
    de: { translation: de },
    es: { translation: es },
    fr: { translation: fr },
    pt: { translation: pt },
    pl: { translation: pl },
    'zh-CN': { translation: zhCN },
    ja: { translation: ja },
  },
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

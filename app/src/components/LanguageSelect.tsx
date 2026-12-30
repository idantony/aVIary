import { useTranslation } from 'react-i18next'

interface Props {
  value: string | null
  onChange: (language: string | null) => void
}

/** Also available before a game is selected, when Settings is not accessible yet. */
export function LanguageSelect({ value, onChange }: Props) {
  const { t } = useTranslation()
  return (
    <select
      className="select"
      aria-label={t('settings.language')}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
    >
      <option value="">{t('settings.languageSystem')}</option>
      <option value="zh-CN" lang="zh-CN">简体中文</option>
      <option value="en" lang="en">English</option>
      <option value="nl" lang="nl">Nederlands</option>
      <option value="ru" lang="ru">Русский</option>
      <option value="de" lang="de">Deutsch</option>
      <option value="es" lang="es">Español</option>
      <option value="fr" lang="fr">Français</option>
      <option value="pt" lang="pt">Português (Brasil)</option>
      <option value="pl" lang="pl">Polski</option>
      <option value="ja" lang="ja">日本語</option>
    </select>
  )
}

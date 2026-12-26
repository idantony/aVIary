import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

/** Switch a single passage without changing the language of the surrounding UI. */
export function OriginalText({ source, children }: { source?: string; children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const [original, setOriginal] = useState(false)
  if (i18n.language !== 'zh-CN' || !source || source === children) return children
  return (
    <>
      {original ? source : children}{' '}
      <button type="button" className="btn-link small view-original" onClick={() => setOriginal(!original)}>
        {t(original ? 'mod.showTranslation' : 'mod.showOriginal')}
      </button>
    </>
  )
}

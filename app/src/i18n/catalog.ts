import type { CatalogMod, Text } from '../api'
import summaries from './summaries.zh-CN.json' with { type: 'json' }
import descriptions from './descriptions.zh-CN.json' with { type: 'json' }
import usage from './usage.zh-CN.json' with { type: 'json' }
import extras from './extras.zh-CN.json' with { type: 'json' }

function chineseText(text: Text): string | undefined {
  return text['zh-CN'] || text['zh-Hans'] || text.zh || text['zh-cn']
}

/** Prefer the author's text, then English, then any language they supplied. */
export function tr(text: Text | undefined, lang: string): string {
  if (!text) return ''
  return (lang === 'zh-CN' ? chineseText(text) : text[lang]) || text.en || Object.values(text)[0] || ''
}

export function checkedRegistry(mod: CatalogMod): boolean {
  return mod.source_id === 'official' && mod.trust === 'checked'
}

// Display only. Never replace a signed catalog field or carry translations over to edited text.
function localSource(text: Text | undefined, lang: string, official: boolean): string | undefined {
  return lang === 'zh-CN' && official && text && !chineseText(text) ? text.en : undefined
}

function lookup(table: Text, text: Text | undefined, lang: string, official: boolean): string {
  const source = localSource(text, lang, official)
  return source && Object.hasOwn(table, source) ? table[source] : tr(text, lang)
}

export function modSummary(mod: CatalogMod, lang: string): string {
  return lookup(summaries, mod.entry.summary, lang, checkedRegistry(mod))
}

export function modDescription(mod: CatalogMod, lang: string): string {
  return lookup(descriptions, mod.entry.description, lang, checkedRegistry(mod))
}

export function usageText(text: Text | undefined, lang: string, official: boolean): string {
  return lookup(usage, text, lang, official)
}

export function extraText(text: Text | undefined, lang: string, official: boolean): string {
  return lookup(extras, text, lang, official)
}

export interface ReleaseTranslation {
  text: string
  summary?: boolean
}

// Release notes are long and often include Markdown. Hash the exact UTF-8 text before
// formatting, and load this larger dictionary only when a Chinese detail page needs it.
export async function releaseTranslation(text: Text, lang: string, official: boolean): Promise<ReleaseTranslation | null> {
  const source = localSource(text, lang, official)
  if (!source || !globalThis.crypto?.subtle) return null
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source))
  const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  const notes: Record<string, ReleaseTranslation> = (await import('./updates.zh-CN.json', { with: { type: 'json' } })).default
  return notes[key] ?? null
}

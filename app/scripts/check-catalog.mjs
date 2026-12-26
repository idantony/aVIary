// Run with Node 24 and a downloaded official index. Only read registry data, never execute it.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { modDescription, modSummary, usageText, extraText, releaseTranslation } from '../src/i18n/catalog.ts'

const path = process.argv[2]
if (!path) throw new Error('Usage: node scripts/check-catalog.mjs index.json')
const { mods, generated } = JSON.parse(readFileSync(path, 'utf8'))
if (!Array.isArray(mods) || !mods.length) throw new Error('Expected a nonempty official mod list')
const missing = new Map()
const counts = {}
const seen = new Map()
const lang = 'zh-CN'
let summaries = 0
function check(field, id, text, translated, version) {
  if (!text?.en) return
  counts[field] = (counts[field] ?? 0) + 1
  if (!seen.has(field)) seen.set(field, new Set())
  seen.get(field).add(text.en)
  const author = text['zh-CN'] || text['zh-Hans'] || text.zh || text['zh-cn']
  if (author || (translated && translated !== text.en && /\p{Script=Han}/u.test(translated))) return
  const key = field === 'updates' ? createHash('sha256').update(text.en).digest('hex') : text.en
  const tag = field + '/' + key
  if (!missing.has(tag)) missing.set(tag, { field, key, original: text.en, entries: [] })
  missing.get(tag).entries.push({ id, version })
}

for (const entry of mods) {
  const mod = { entry, source_id: 'official', trust: 'checked' }
  const { id } = entry
  check('summaries', id, entry.summary, modSummary(mod, lang))
  check('descriptions', id, entry.description, modDescription(mod, lang))
  check('usage', id, entry.how_to_use, usageText(entry.how_to_use, lang, true))
  for (const v of entry.versions) {
    const { version, changelog } = v
    if (changelog?.en) {
      const note = await releaseTranslation(changelog, lang, true)
      if (note?.summary && !seen.get('updates')?.has(changelog.en)) summaries++
      check('updates', id, changelog, note?.text, version)
    }
    const extra = (text) => check('extras', id, text, extraText(text, lang, true), version)
    for (const part of v.extras ?? []) {
      extra(part.label)
      extra(part.about)
    }
    for (const launch of v.launch ?? []) extra(launch.label)
    extra(v.installer?.uninstall_help)
  }
}
const unique = Object.fromEntries([...seen].map(([field, values]) => [field, values.size]))
console.log(JSON.stringify({ generated, mods: mods.length, counts, unique, summaries, missing: [...missing.values()] }, null, 2))
if (missing.size) process.exitCode = 1

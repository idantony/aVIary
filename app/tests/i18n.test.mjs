import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import i18next from 'i18next'
import { modSummary } from '../src/api.ts'

const load = (locale) => JSON.parse(readFileSync(new URL('../src/i18n/' + locale + '.json', import.meta.url), 'utf8'))
const en = load('en')
const zh = load('zh-CN')

function flatten(data, prefix = '') {
  return Object.entries(data).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flatten(value, prefix + key + '.'),
  )
}

const tokens = (s) => (s.match(/{{[^}]+}}/g) ?? []).sort()
const original = new Map(flatten(en))

test('Simplified Chinese covers every UI string and preserves interpolation tokens', () => {
  const translated = new Map(flatten(zh))
  assert.deepEqual([...translated.keys()].sort(), [...original.keys()].sort())
  for (const [key, value] of translated) {
    assert.ok(value.trim(), key)
    assert.doesNotMatch(value, /\uFFFD/, key)
    assert.deepEqual(tokens(value), tokens(original.get(key)), key)
  }
})

test('Chinese counts render without relying on the English fallback', async () => {
  const i18n = i18next.createInstance()
  await i18n.init({ lng: 'zh-CN', fallbackLng: false, resources: { 'zh-CN': { translation: zh } } })
  for (const key of original.keys()) {
    if (!key.endsWith('_other')) continue
    const base = key.slice(0, -6)
    for (const count of [0, 1, 12]) {
      const label = i18n.t(base, { count, build: 'VODKA' })
      assert.match(label, /\p{Script=Han}/u, base)
      assert.ok(label.includes(String(count)), base)
      assert.ok(!label.includes('{{'), base)
    }
  }
})

test('only unchanged, checked registry summaries use the local Chinese translations', () => {
  const translations = load('summaries.zh-CN')
  for (const [en, zhCN] of Object.entries(translations)) {
    const mod = { entry: { summary: { en } }, source_id: 'official', trust: 'checked' }
    assert.match(zhCN, /\p{Script=Han}/u)
    assert.equal(modSummary(mod, 'zh-CN'), zhCN)
    assert.equal(modSummary(mod, 'en'), en)
    assert.equal(modSummary({ ...mod, trust: 'unverified' }, 'zh-CN'), en)
    assert.equal(modSummary({ ...mod, source_id: 'another-list' }, 'zh-CN'), en)
    mod.entry.summary.en = en + ' [updated]'
    assert.equal(modSummary(mod, 'zh-CN'), mod.entry.summary.en)
    mod.entry.summary.en = en
    mod.entry.summary['zh-Hans'] = '作者提供的中文简介'
    assert.equal(modSummary(mod, 'zh-CN'), '作者提供的中文简介')
  }
})

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import i18next from 'i18next'
import { modSummary } from '../src/api.ts'
import { extraText, modDescription, releaseTranslation, usageText } from '../src/i18n/catalog.ts'
import { buildGuides } from '../src/guides.ts'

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
      const place = i18n.t('addmod.place.plugins')
      const label = i18n.t(base, { count, build: 'VODKA', place })
      if (base === 'addmod.filesTo') assert.ok(label.includes(place), base)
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

test('descriptions, usage and extras require an exact official match and honor author translations', () => {
  const descriptions = (text, lang, official) =>
    modDescription({ entry: { description: text }, source_id: 'official', trust: official ? 'checked' : 'unverified' }, lang)
  for (const [table, lookup] of [['descriptions', descriptions], ['usage', usageText], ['extras', extraText]]) {
    for (const [en, translated] of Object.entries(load(table + '.zh-CN'))) {
      assert.match(translated, /\p{Script=Han}/u)
      assert.doesNotMatch(translated, /\uFFFD/)
      assert.equal(lookup({ en }, 'zh-CN', true), translated)
      assert.equal(lookup({ en }, 'zh-CN', false), en)
      assert.equal(lookup({ en }, 'nl', true), en)
      assert.equal(lookup({ en: en + '!' }, 'zh-CN', true), en + '!')
      assert.equal(lookup({ en, 'zh-Hans': '作者说明' }, 'zh-CN', true), '作者说明')
    }
    assert.equal(lookup(undefined, 'zh-CN', true), '')
    assert.equal(lookup({ en: 'constructor' }, 'zh-CN', true), 'constructor')
  }
})

test('installed guides work offline, preserve hotkeys and keep the original passage available', () => {
  const en = 'In the game, press F4.'
  const mod = { key: 'example', source: 'official', enabled: true, how_to_use: { en } }
  const installed = { state: { mods: { example: mod } } }
  const [guide] = buildGuides(installed, 'zh-CN')
  assert.equal(guide.text, '在游戏中按 F4。')
  assert.equal(guide.original, en)
  assert.equal(buildGuides(installed, 'en')[0].text, en)
  mod.source = 'other'
  assert.equal(buildGuides(installed, 'zh-CN')[0].text, en)
  mod.how_to_use.zh = '作者提供的说明'
  assert.equal(buildGuides(installed, 'zh-CN')[0].text, '作者提供的说明')
})

test('release notes match the exact UTF-8 source, including line endings', async () => {
  const en = 'Fixed the timer bug.\r\n\r\nBack to no known issues :)'
  const hit = await releaseTranslation({ en }, 'zh-CN', true)
  assert.match(hit.text, /计时器/)
  assert.equal(hit.summary, true)
  assert.equal(await releaseTranslation({ en: en.replaceAll('\r', '') }, 'zh-CN', true), null)
  assert.equal(await releaseTranslation({ en }, 'zh-CN', false), null)
  assert.equal(await releaseTranslation({ en, zh: '作者提供的说明' }, 'zh-CN', true), null)
  assert.equal(await releaseTranslation({ en }, 'en', true), null)
  assert.equal(await releaseTranslation({}, 'zh-CN', true), null)
  for (const [key, translation] of Object.entries(load('updates.zh-CN'))) {
    assert.match(key, /^[a-f0-9]{64}$/)
    assert.match(translation.text, /\p{Script=Han}/u)
    assert.doesNotMatch(translation.text, /\uFFFD/)
  }
})

test('Protagonist Swap Mod keeps its controls, config option and compatibility warning in Chinese', () => {
  const find = (name, prefix) => Object.keys(load(name + '.zh-CN')).find((key) => key.startsWith(prefix))
  const description = { en: find('descriptions', 'Lucia and Jason are set separately') }
  const how = { en: find('usage', 'Load your save and press F5 (controller: RB + D-pad right)') }
  const mod = { entry: { description }, source_id: 'official', trust: 'checked' }
  assert.match(modDescription(mod, 'zh-CN'), /请勿与 Vicky Love、Mandy Love/)
  const translated = usageText(how, 'zh-CN', true)
  for (const token of ['读取存档', 'F5', 'RB', '方向键右', 'wardrobe_profiles = on', 'protagonist-swap.ini']) {
    assert.ok(translated.includes(token), token)
  }
  assert.equal(usageText(how, 'en', true), how.en)
})

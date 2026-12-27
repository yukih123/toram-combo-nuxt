import { describe, expect, it } from 'vitest'
import { normalizeForSearch, trimPendingRomaji } from '~/utils/search'

describe('normalizeForSearch', () => {
  it.each([
    ['はーどひっと', 'ハードヒット'],
    ['ﾊｰﾄﾞﾋｯﾄ', 'ハードヒット'],
    ['ヴ', 'ゔ'],
    ['ＬＶ１０', 'Lv10'],
    ['MP　100', 'mp100'],
  ])('%sと%sを同一視する', (a, b) => {
    expect(normalizeForSearch(a)).toBe(normalizeForSearch(b))
  })
})

describe('trimPendingRomaji', () => {
  it.each([
    ['はーｄ', 'はー'],
    ['はーd', 'はー'],
    ['ｈ', ''],
    ['はーど', 'はーど'],
  ])('%s → %s', (text, expected) => {
    expect(trimPendingRomaji(text)).toBe(expected)
  })
})

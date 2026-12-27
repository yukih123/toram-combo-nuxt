import { describe, expect, it } from 'vitest'
import type { EffectKey } from '~/data/effects'
import { skillCategories } from '~/data/skills'
import { calcMp, calcPoint, isDuplicate, type ComboStep } from '~/utils/combo'

const step = (mp: number, effect: EffectKey | null = null, halve_next = false, name = `MP ${mp}`): ComboStep => ({
  skill: { name, mp, can_start: true, halve_next },
  effect,
})
const blank: ComboStep = { skill: null, effect: null }

describe('calcMp', () => {
  it.each<[string, ComboStep[], number]>([
    ['未選択なら0', [blank], 0],
    ['合計する', [step(100), step(200), blank], 300],
    ['連撃は起点からの数×100減る', [step(100), step(300, 'continue'), step(300, 'continue')], 400],
    ['連撃で負になっても0', [step(100), step(0, 'continue')], 100],
    ['〆は消費なし', [step(100), step(500, 'cancel')], 100],
    ['執念は消費なし', [step(100), step(500, 'obsess')], 100],
    ['反射(成功)の次は-100', [step(100), step(200, 'reflexion_success'), step(300)], 500],
    ['強打は最後だけ2倍', [step(100), step(200, 'strike'), blank], 500],
    ['強打は途中なら等倍', [step(100), step(200, 'strike'), step(300)], 600],
    ['半減は100単位で切り上げ', [step(100, null, true), step(300)], 300],
    ['充填は次から引く', [step(100), step(200, 'fill'), step(500)], 400],
    ['余った充填は最後に加える', [step(100), step(500, 'fill'), step(200)], 400],
    ['充填は〆で消える', [step(100), step(500, 'fill'), step(200, 'cancel')], 100],
  ])('%s', (_, steps, expected) => {
    expect(calcMp(steps)).toBe(expected)
  })
})

describe('calcPoint', () => {
  it('起点は0、スキルと特殊効果で1ずつ増える', () => {
    expect(calcPoint([blank])).toBe(0)
    expect(calcPoint([step(100), blank])).toBe(0)
    expect(calcPoint([step(100), step(200, 'none'), step(300, 'fill')])).toBe(3)
  })
})

describe('isDuplicate', () => {
  it('括弧を除いた名前で比べ、起点は対象外', () => {
    const steps = [step(100, null, false, 'A(片手剣)'), step(200, null, false, 'A(両手剣)'), blank]
    expect(steps.map((_, i) => isDuplicate(steps, i))).toEqual([false, true, false])
  })
  it('MP0のスキルは対象外', () => {
    expect(isDuplicate([step(0), step(0)], 1)).toBe(false)
  })
})

it('スキル名は一意', () => {
  const names = skillCategories.flatMap(c => c.skills.map(s => s.name))
  expect(new Set(names).size).toBe(names.length)
})

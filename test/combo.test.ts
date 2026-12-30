import { describe, expect, it } from 'vitest'
import type { EffectKey } from '~/data/effects'
import { skillCategories } from '~/data/skills'
import { calcMp, calcPoint, calcPowerChanges, exceedsMaxPoint, isDuplicate, isInvalidEnd, isInvalidStart, takeUntilCancel, type ComboStep } from '~/utils/combo'

const step = (mp: number | 'all', effect: EffectKey | null = null, halveNext = false, name = `MP ${mp}`, variant?: string): ComboStep => ({
  skill: { name, variant, label: name, mp, canStart: true, halveNext, repeatable: false },
  effect,
})
const blank: ComboStep = { skill: null, effect: null }

describe('takeUntilCancel', () => {
  it('最初の〆より後を除く', () => {
    const steps = [step(100), step(200, 'cancel'), step(300, 'cancel'), blank]
    expect(takeUntilCancel(steps)).toEqual(steps.slice(0, 2))
  })
  it('〆がなければ全て残す', () => {
    const steps = [step(100), step(200, 'strike'), blank]
    expect(takeUntilCancel(steps)).toEqual(steps)
  })
})

describe('calcMp', () => {
  it.each<[string, ComboStep[], number]>([
    ['未選択なら0', [blank], 0],
    ['合計する', [step(100), step(200), blank], 300],
    ['連撃は起点からの数×100減る', [step(100), step(300, 'continue'), step(300, 'continue')], 400],
    ['連撃で負になっても0', [step(100), step(0, 'continue')], 100],
    ['〆は消費なし', [step(100), step(500, 'cancel')], 100],
    ['執念は消費なし', [step(100), step(500, 'obsess')], 100],
    ['反射(成功)の次は-100', [step(100), step(200, 'reflexion_success'), step(300)], 500],
    ['反射(成功)の次がMP0でも負にならない', [step(100), step(200, 'reflexion_success'), step(0)], 300],
    ['反射(成功)の次がMP0でも充填の残りは増えない', [step(100), step(300, 'fill'), step(100, 'reflexion_success'), step(0)], 300],
    ['強打は最後だけ2倍', [step(100), step(200, 'strike'), blank], 500],
    ['強打は途中なら等倍', [step(100), step(200, 'strike'), step(300)], 600],
    ['半減は100単位で切り上げ', [step(100, null, true), step(300)], 300],
    ['充填は次から引く', [step(100), step(200, 'fill'), step(500)], 400],
    ['余った充填は最後に加える', [step(100), step(500, 'fill'), step(200)], 400],
    ['全MP消費は残りMPを使い切る', [step(300), step('all'), blank], 2000],
    ['全MP消費が起点なら最大MP', [step('all')], 2000],
    ['全MP消費の連撃は残りMPから減る', [step(100), step('all', 'continue')], 1900],
    ['全MP消費の前が半減なら残りMPの半分', [step(100, null, true), step('all')], 1100],
    ['全MP消費の前が反射(成功)なら-100', [step(100), step(200, 'reflexion_success'), step('all')], 1900],
    ['全MP消費は前の充填が引かれる', [step(100), step(800, 'fill'), step('all', 'continue')], 1000],
    ['全MP消費の充填はMP0扱い', [step(100), step('all', 'fill'), step(300)], 400],
    ['全MP消費の強打は最後でも2倍にならない', [step(100), step('all', 'strike'), blank], 2000],
    ['全MP消費の前が半減なら、最後の強打でも残りMPの半分', [step(100, null, true), step('all', 'strike')], 1100],
    ['全MP消費の執念は消費なし', [step(100), step('all', 'obsess')], 100],
    ['全MP消費の〆は消費なし', [step(100), step('all', 'cancel')], 100],
    ['MPを使い切った後の全MP消費は0', [step(100), step('all'), step('all')], 2000],
    ['充填は〆で消える', [step(100), step(500, 'fill'), step(200, 'cancel')], 100],
  ])('%s', (_, steps, expected) => {
    expect(calcMp(steps)).toBe(expected)
  })
})

describe('calcMp(位置で消費MPが変わるスキル)', () => {
  const skills = skillCategories.flatMap(({ skills }) => skills)
  const find = (name: string, effect: EffectKey | null = null): ComboStep => ({ skill: skills.find(skill => skill.name === name)!, effect })
  const aerial = (effect?: EffectKey) => find('エリアルスレイ', effect)
  const horizontal = (effect?: EffectKey) => find('ホライゾナルカット', effect)

  it.each<[string, ComboStep[], number]>([
    ['エリアルスレイは起点なら300', [aerial(), step(100)], 400],
    ['エリアルスレイは起点以外なら100', [step(100), aerial(), step(100)], 300],
    ['エリアルスレイは最後でも100、強打なら2倍', [step(100), aerial('strike'), blank], 300],
    ['ホライゾナルカットは起点なら300', [horizontal(), step(100)], 400],
    ['ホライゾナルカットは起点だけでも300', [horizontal(), blank], 300],
    ['ホライゾナルカットは途中なら600', [step(100), horizontal(), step(100), blank], 800],
    ['ホライゾナルカットは最後なら0', [step(100), horizontal(), blank], 100],
    ['ホライゾナルカットは最後なら強打でも0', [step(100), horizontal('strike'), blank], 100],
    ['ホライゾナルカットは後ろに〆があれば最後ではない', [step(100), horizontal(), step(100, 'cancel')], 700],
  ])('%s', (_, steps, expected) => {
    expect(calcMp(steps)).toBe(expected)
  })
})

describe('calcPowerChanges', () => {
  it.each<[string, (EffectKey | null)[], (number | null)[]]>([
    ['威力に関係しない効果は0', [null, 'none', 'mind', 'quick'], [0, 0, 0, 0]],
    ['強打は+50%、次は-50%', [null, 'strike', 'none', 'none'], [0, 50, -50, 0]],
    ['強打が続くと打ち消し合う', [null, 'strike', 'strike', 'none'], [0, 50, 0, -50]],
    ['連撃は発動するたびに下がる', [null, 'continue', 'none', 'continue'], [0, -10, 0, -20]],
    ['充填は20%ずつ緩和', [null, 'fill', 'none', 'none', 'none', 'none'], [0, -80, -60, -40, -20, 0]],
    [
      '2つ目の充填は1つ目が終わるまで緩和されず、下限は-90%',
      [null, 'fill', 'fill', 'none', 'none', 'none', 'none', 'none', 'none'],
      [0, -80, -90, -90, -90, -80, -60, -40, -20],
    ],
    ['吸血は次から血気になり、上限は+50%', [null, 'bloodsuck', 'none', 'strike'], [0, 0, 12, 50]],
    ['〆以降は発動しない', [null, 'strike', 'cancel', 'none'], [0, 50, null, null]],
  ])('%s', (_, effects, expected) => {
    expect(calcPowerChanges(effects.map(effect => step(100, effect)))).toEqual(expected)
  })
  it('未選択の行はnull', () => {
    expect(calcPowerChanges([step(100), blank])).toEqual([0, null])
  })
})

describe('calcPoint', () => {
  it('起点は0、スキルと特殊効果で1ずつ増える', () => {
    expect(calcPoint([blank])).toBe(0)
    expect(calcPoint([step(100), blank])).toBe(0)
    expect(calcPoint([step(100), step(200, 'none'), step(300, 'fill')])).toBe(3)
  })
})

describe('exceedsMaxPoint', () => {
  // 起点 + 特殊効果つき9行(18) + なし2行(2) = 20
  const full = [
    step(100),
    ...Array.from({ length: 9 }, () => step(100, 'mind')),
    step(100, 'none'),
    step(100, 'none'),
    blank,
  ]

  it('上限のとき、「なし」の行に特殊効果は付けられない', () => {
    expect(calcPoint(full)).toBe(20)
    expect(exceedsMaxPoint(full, 11, 'continue')).toBe(true)
    expect(exceedsMaxPoint(full, 11, 'cancel')).toBe(true)
    expect(exceedsMaxPoint(full, 11, 'none')).toBe(false)
  })
  it('上限でも、特殊効果どうしの変更はできる', () => {
    expect(exceedsMaxPoint(full, 1, 'continue')).toBe(false)
  })
  it('上限の手前なら特殊効果を付けられる', () => {
    expect(exceedsMaxPoint(full.toSpliced(11, 1), 10, 'continue')).toBe(false)
  })
  it('途中の行を〆にすると以降の行が減るので選べる', () => {
    expect(exceedsMaxPoint(full, 10, 'cancel')).toBe(false)
  })
  it('〆をやめて元に戻る行も数える', () => {
    const canceled = full.with(10, step(100, 'cancel'))
    expect(exceedsMaxPoint(canceled, 10, 'continue')).toBe(true)
    expect(exceedsMaxPoint(canceled, 10, 'none')).toBe(false)
  })
})

describe('isDuplicate', () => {
  it('variantが違っても同じスキルとみなし、起点は対象外', () => {
    const steps = [step(100, null, false, 'A', '片手剣'), step(200, null, false, 'A', '両手剣'), blank]
    expect(steps.map((_, i) => isDuplicate(steps, i))).toEqual([false, true, false])
  })
  it('MP0のスキルは対象外', () => {
    expect(isDuplicate([step(0), step(0)], 1)).toBe(false)
  })
  it('MP0でも、variant違いの同じスキルとは重複とみなす', () => {
    const base = step(400, null, false, 'A')
    const shot = step(0, null, false, 'A', '発射')
    const check = (steps: ComboStep[]) => steps.map((_, i) => isDuplicate(steps, i))
    expect(check([base, shot])).toEqual([false, true])
    expect(check([step(100), base, shot])).toEqual([false, true, true])
    expect(check([step(100), shot, shot])).toEqual([false, false, false])
  })
  it('調整用スキルは何度使っても対象外', () => {
    const adjusters = skillCategories.find(({ name }) => name === '調整用')!.skills
    for (const skill of adjusters) {
      const steps = [step(100), { skill, effect: null }, { skill, effect: null }]
      expect(steps.map((_, i) => isDuplicate(steps, i))).toEqual([false, false, false])
    }
  })
  it('調整用以外のスキルは、2回使うと重複とみなす', () => {
    const skill = skillCategories[0]!.skills[0]!
    const steps = [step(100), { skill, effect: null }, { skill, effect: null }]
    expect(steps.map((_, i) => isDuplicate(steps, i))).toEqual([false, true, true])
  })
})

it('スキルの表示名は一意', () => {
  const labels = skillCategories.flatMap(c => c.skills.map(s => s.label))
  expect(new Set(labels).size).toBe(labels.length)
})

describe('isInvalidStart', () => {
  const smash = step(100)
  const gladiate: ComboStep = {
    skill: { name: 'グラディエイト', label: 'グラディエイト', mp: 0, canStart: false, halveNext: true, repeatable: false },
    effect: null,
  }
  it('起点に使えないスキルは起点の行だけ対象', () => {
    expect(isInvalidStart([gladiate, smash], 0)).toBe(true)
    expect(isInvalidStart([smash, gladiate], 1)).toBe(false)
  })
  it('起点に使えるスキルと未選択の行は対象外', () => {
    expect(isInvalidStart([smash, gladiate], 0)).toBe(false)
    expect(isInvalidStart([blank], 0)).toBe(false)
  })
  it('消費MPが0のスキルは、調整用も含めて起点に使えない', () => {
    const startable = skillCategories.flatMap(c => c.skills).filter(s => s.mp === 0 && s.canStart)
    expect(startable.map(s => s.label)).toEqual([])
  })
})

describe('isInvalidEnd', () => {
  const strike = step('all', 'strike')
  it('全MP消費の強打が最後なら対象。空の入力行は次のスキルに数えない', () => {
    expect(isInvalidEnd([step(100), strike], 1)).toBe(true)
    expect(isInvalidEnd([step(100), strike, blank], 1)).toBe(true)
    expect(isInvalidEnd([step(100), strike, { skill: null, effect: 'mind' }], 1)).toBe(true)
  })
  it('後ろにスキルがあれば対象外', () => {
    expect(isInvalidEnd([step(100), strike, step(100), blank], 1)).toBe(false)
    expect(isInvalidEnd([step(100), strike, step(100, 'cancel')], 1)).toBe(false)
  })
  it('強打以外の全MP消費と、ほかのスキルの強打は対象外', () => {
    expect(isInvalidEnd([step(100), step('all')], 1)).toBe(false)
    expect(isInvalidEnd([step(100), step('all', 'fill')], 1)).toBe(false)
    expect(isInvalidEnd([step(100), step(200, 'strike')], 1)).toBe(false)
  })
})

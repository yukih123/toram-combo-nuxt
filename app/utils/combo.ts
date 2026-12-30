import type { EffectKey } from '~/data/effects'
import type { Skill } from '~/data/skills'

export interface ComboStep {
  skill: Skill | null
  effect: EffectKey | null
}

export const MAX_COMBO_POINT = 20
/** ゲームの最大MP。全MPを消費するスキルの計算に使う */
export const MAX_MP = 2000

/** コンボは〆で終わるので、最初の〆までを取り出す。〆がなければ全て。 */
export function takeUntilCancel<T extends ComboStep>(steps: readonly T[]): T[] {
  const index = steps.findIndex(({ effect }) => effect === 'cancel')
  return index === -1 ? [...steps] : steps.slice(0, index + 1)
}

/** コンボ内の位置に応じた、軽減などを計算する前の消費MP */
function getBaseMp(skill: Skill, isStart: boolean, isEnd: boolean): number | 'all' {
  if (isStart) return skill.mpAtStart ?? skill.mp
  if (isEnd && skill.mpAtEnd !== undefined) return skill.mpAtEnd
  return skill.mpAfterStart ?? skill.mp
}

/** コンボ全体の消費MP。スキル未選択の行があればその手前までを計算する。 */
export function calcMp(steps: readonly ComboStep[]): number {
  let lastIndex = steps.length - 1
  if (lastIndex > 0 && !steps[lastIndex]?.skill) {
    lastIndex--
  }

  let sum = 0
  let filledMp = 0

  for (const [index, { skill, effect }] of steps.entries()) {
    if (!skill) break

    // 〆なら消費なし。充填されたMPも消費されない
    if (effect === 'cancel') {
      filledMp = 0
      continue
    }
    // 執念なら消費なし(全てHPでまかなう想定)
    if (effect === 'obsess') continue

    const prev = steps[index - 1]
    const baseMp = getBaseMp(skill, index === 0, index === lastIndex)
    const consumesAll = baseMp === 'all'
    // 全MPを消費するスキルは、その時点の残りMPを元に軽減などを計算する
    let mp = baseMp === 'all' ? Math.max(MAX_MP - sum, 0) : baseMp

    // 前が反射(成功)なら-100(0未満にはならない)
    if (prev?.effect === 'reflexion_success') mp = Math.max(mp - 100, 0)

    // 強打で最後なら2倍。全MPを消費するスキルは、強打だと後ろに次のスキルが必要なので2倍にしない
    if (effect === 'strike' && index === lastIndex && !consumesAll) mp *= 2

    // 前が半減スキルなら半減(100単位で切り上げ)
    if (prev?.skill?.halveNext) mp = Math.ceil(mp / 100 / 2) * 100

    // 充填ならここでは消費せず、以降のスキルから差し引く
    // 全MPを消費するスキルの充填は、MP0として扱われる
    if (effect === 'fill') {
      filledMp = consumesAll ? 0 : mp
      continue
    }

    // 連撃なら起点から数えて100ずつ減る
    if (effect === 'continue') {
      mp -= index * 100
      if (mp < 0) continue
    }

    // 充填されたMPがあれば引く
    if (filledMp > 0) {
      const used = Math.min(filledMp, mp)
      filledMp -= used
      mp -= used
    }

    sum += mp
  }

  // 最後に充填が残っていたら加える
  return sum + Math.max(filledMp, 0)
}

const MIN_POWER_CHANGE = -90
const MAX_POWER_CHANGE = 50
/** 充填の威力低下が続くスキル数(付与したスキルを含む) */
const FILL_LENGTH = 4

/** 各行の特殊効果による威力の増減(%)。スキル未選択の行と〆以降は発動しないのでnull。 */
export function calcPowerChanges(steps: readonly ComboStep[]): (number | null)[] {
  let continueCount = 0
  let bloodPower = 0
  let canceled = false
  /** 充填ごとの、威力低下が緩和され始める位置 */
  const fillStarts: number[] = []

  return steps.map(({ skill, effect }, index) => {
    if (effect === 'cancel') canceled = true
    if (canceled || !skill) return null

    // 前の吸血による血気。10秒間の効果だが、コンボの最後まで続く想定
    let change = bloodPower

    // 強打なら+50%、前が強打なら-50%
    if (effect === 'strike') change += 50
    if (steps[index - 1]?.effect === 'strike') change -= 50

    // 連撃は発動するたびに10%ずつ下がる
    if (effect === 'continue') {
      continueCount++
      change -= continueCount * 10
    }

    // 充填は-80%から20%ずつ緩和。前の充填の威力低下が終わるまでは緩和されない
    if (effect === 'fill') {
      const last = fillStarts.at(-1)
      fillStarts.push(last === undefined ? index : Math.max(index, last + FILL_LENGTH))
    }
    for (const start of fillStarts) {
      change -= Math.max(80 - Math.max(index - start, 0) * 20, 0)
    }

    // 吸血は次のスキルから血気になる。コンボ2なら+12%、コンボ10以降は+20%
    if (effect === 'bloodsuck') bloodPower = Math.min(index + 11, 20)

    return Math.min(Math.max(change, MIN_POWER_CHANGE), MAX_POWER_CHANGE)
  })
}

/** コンボポイント。起点は0、以降はスキルと特殊効果(なし以外)がそれぞれ1。 */
export function calcPoint(steps: readonly ComboStep[]): number {
  return steps.reduce((sum, { skill, effect }) => {
    if (skill) sum++
    if (effect && effect !== 'none') sum++
    return Math.max(sum, 0)
  }, -1)
}

/** その行の特殊効果を変えると、コンボポイントが上限を超えるか。〆をやめて元に戻る行も含めるため、stepsには全ての行を渡す。 */
export function exceedsMaxPoint(steps: readonly ComboStep[], index: number, effect: EffectKey): boolean {
  const changed = steps.map((step, i) => i === index ? { ...step, effect } : step)
  return calcPoint(takeUntilCancel(changed)) > MAX_COMBO_POINT
}

/**
 * 同じスキル(variant違いを含む)が他の行で使われているか。起点は対象外。
 * MP0のスキルは繰り返し使えるが、variant違いとは併用できない。調整用スキルは常に対象外。
 */
export function isDuplicate(steps: readonly ComboStep[], index: number): boolean {
  const skill = steps[index]?.skill
  if (index === 0 || !skill || skill.repeatable) return false
  return steps.some((step, i) =>
    i !== index
    && step.skill?.name === skill.name
    && (skill.mp !== 0 || step.skill.variant !== skill.variant),
  )
}

/** 起点に使えないスキルが起点になっているか。起点の行を削除して次の行が繰り上がると起こる。 */
export function isInvalidStart(steps: readonly ComboStep[], index: number): boolean {
  return index === 0 && steps[0]?.skill?.canStart === false
}

/** 強打を付けた全MPを消費するスキルで終わっているか。ゲームでは、後ろに次のスキルがないとこの組み合わせにできない。 */
export function isInvalidEnd(steps: readonly ComboStep[], index: number): boolean {
  const step = steps[index]
  return step?.skill?.mp === 'all' && step.effect === 'strike' && !steps[index + 1]?.skill
}

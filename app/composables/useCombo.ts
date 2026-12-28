import type { EffectKey } from '~/data/effects'
import type { ComboStep } from '~/utils/combo'

export interface ComboRow extends ComboStep {
  id: number
}

export function useCombo() {
  let nextId = 0
  const createRow = (): ComboRow => ({ id: nextId++, skill: null, effect: null })

  const allRows = ref<ComboRow[]>([createRow()])
  /** 表示・計算する行。〆より後は、〆をやめたら元に戻せるようallRowsに残しておく */
  const rows = computed(() => takeUntilCancel(allRows.value))
  const mp = computed(() => calcMp(rows.value))
  const powerChanges = computed(() => calcPowerChanges(rows.value))
  const point = computed(() => calcPoint(rows.value))
  const isFull = computed(() => point.value >= MAX_COMBO_POINT)

  /** 上限を超えるため選べない特殊効果か */
  function isEffectDisabled(index: number, effect: EffectKey) {
    return exceedsMaxPoint(allRows.value, index, effect)
  }

  /** 最後の行が埋まったら次の入力欄を出す */
  function ensureBlankRow() {
    if (allRows.value.at(-1)?.skill !== null) allRows.value.push(createRow())
  }

  function deleteRow(index: number) {
    allRows.value.splice(index, 1)
    // 〆の行を消して元に戻った行で上限を超えるなら、超えた分は残せない
    while (point.value > MAX_COMBO_POINT) allRows.value.pop()
    ensureBlankRow()
    // 起点には特殊効果を付けられない
    allRows.value[0]!.effect = null
  }

  function clearRows() {
    allRows.value = [createRow()]
  }

  return { rows, mp, powerChanges, point, isFull, isEffectDisabled, ensureBlankRow, deleteRow, clearRows }
}

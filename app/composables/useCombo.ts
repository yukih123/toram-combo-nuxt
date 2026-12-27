import type { ComboStep } from '~/utils/combo'

export interface ComboRow extends ComboStep {
  id: number
}

export function useCombo() {
  let nextId = 0
  const createRow = (): ComboRow => ({ id: nextId++, skill: null, effect: null })

  const rows = ref<ComboRow[]>([createRow()])
  const mp = computed(() => calcMp(rows.value))
  const powerChanges = computed(() => calcPowerChanges(rows.value))
  const point = computed(() => calcPoint(rows.value))
  const isFull = computed(() => point.value >= MAX_COMBO_POINT)

  /** 最後の行が埋まったら次の入力欄を出す */
  function ensureBlankRow() {
    if (rows.value.at(-1)?.skill !== null) rows.value.push(createRow())
  }

  function deleteRow(index: number) {
    rows.value.splice(index, 1)
    ensureBlankRow()
    // 起点には特殊効果を付けられない
    rows.value[0]!.effect = null
  }

  function clearRows() {
    rows.value = [createRow()]
  }

  return { rows, mp, powerChanges, point, isFull, ensureBlankRow, deleteRow, clearRows }
}

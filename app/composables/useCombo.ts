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

  /** 最後の行が埋まったら次の入力欄を出す */
  function ensureBlankRow() {
    if (allRows.value.at(-1)?.skill !== null) allRows.value.push(createRow())
  }

  function deleteRow(index: number) {
    allRows.value.splice(index, 1)
    ensureBlankRow()
    // 起点には特殊効果を付けられない
    allRows.value[0]!.effect = null
  }

  function clearRows() {
    allRows.value = [createRow()]
  }

  return { rows, mp, powerChanges, point, isFull, ensureBlankRow, deleteRow, clearRows }
}

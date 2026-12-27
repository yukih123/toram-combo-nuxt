<script setup lang="ts">
import { CircleCloseFilled, DeleteFilled } from '@element-plus/icons-vue'
import { effects } from '~/data/effects'
import { skillCategories } from '~/data/skills'

const { rows, mp, powerChanges, point, isFull, ensureBlankRow, deleteRow, clearRows } = useCombo()
</script>

<template>
  <form class="form" @submit.prevent>
    <div class="row title">
      <span>スキル</span>
      <span>特殊効果</span>
    </div>

    <template v-for="(row, index) in rows" :key="row.id">
      <div class="row">
        <ElSelect
          v-model="row.skill"
          value-key="label"
          placeholder="スキルを選択"
          aria-label="スキル"
          :disabled="isFull && !row.skill"
          @change="ensureBlankRow"
        >
          <ElOptionGroup
            v-for="category in skillCategories"
            :key="category.name"
            :label="category.name"
          >
            <ElOption
              v-for="skill in category.skills"
              :key="skill.label"
              :label="`${skill.label} ${skill.mp}`"
              :value="skill"
              :disabled="index === 0 && !skill.canStart"
            />
          </ElOptionGroup>
        </ElSelect>

        <span v-if="index === 0" class="first-effect">なし</span>
        <ElSelect
          v-else
          v-model="row.effect"
          placeholder="特殊効果を選択"
          aria-label="特殊効果"
          :disabled="isFull && !row.skill"
        >
          <ElOption
            v-for="(label, key) in effects"
            :key="key"
            :label="label"
            :value="key"
            :disabled="isFull && row.effect === null && key !== 'none'"
          />
        </ElSelect>

        <button
          v-if="row.skill"
          type="button"
          class="delete"
          aria-label="この行を削除"
          @click="deleteRow(index)"
        >
          <ElIcon><DeleteFilled /></ElIcon>
        </button>
      </div>
      <p v-if="powerChanges[index]" class="power" :class="powerChanges[index] > 0 ? 'power-up' : 'power-down'">
        威力 <span class="point">{{ powerChanges[index] > 0 ? `+${powerChanges[index]}%` : `${powerChanges[index]}%` }}</span>
      </p>
      <p v-if="isDuplicate(rows, index)" class="error">
        <ElIcon><CircleCloseFilled /></ElIcon> 既に使われています
      </p>
    </template>

    <div class="footer">
      <ul class="result">
        <li>消費MP <span class="point">{{ mp }}</span></li>
        <li>コンボポイント <span class="point">{{ point }}</span></li>
      </ul>
      <button v-if="rows.length > 1" type="button" class="clear" @click="clearRows">
        すべてクリア
      </button>
    </div>
  </form>
</template>

<style scoped>
.form {
  margin: 20px 0;
  border: 25px solid var(--color-form-bg);
  border-image: url('/images/frame2.png') fill 25 round;
  background: var(--color-form-bg) padding-box;
  color: var(--color-form-text);
}
.row {
  display: grid;
  grid-template-columns: 17fr 6fr 1em;
  gap: 5px;
  align-items: center;
  margin-top: 6px;
}
.row > * {
  min-width: 0;
}
.title {
  margin-top: 0;
  font-size: small;
}
.title + .row {
  margin-top: 0;
}
.first-effect {
  padding-left: 2.5px;
}
.delete {
  display: flex;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-size: inherit;
  cursor: pointer;
}
.power {
  margin-top: 2px;
  padding-left: 8px;
  font-size: smaller;
}
.power-up {
  color: var(--color-power-up);
}
.power-down {
  color: var(--color-power-down);
}
.error {
  margin-top: 2px;
  color: var(--color-danger);
  font-size: smaller;
}
.error .el-icon {
  vertical-align: -0.125em;
}
.footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin: 20px 0 5px;
}
.clear {
  padding: 5px 12px;
  border: 1px solid;
  border-radius: 4px;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.result {
  padding: 0;
  list-style: none;
}
.result li::before {
  content: '†';
  display: inline-block;
  margin: 0 6px 0 5px;
  transform: rotate(-90deg);
}
.point {
  margin-left: 5px;
}
:deep(.el-select__wrapper) {
  min-height: 40px;
  padding: 0 8px;
  font-family: inherit;
}
</style>

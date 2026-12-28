<script setup lang="ts">
import { skillCategories, type Skill } from '~/data/skills'

defineProps<{
  /** 起点の行か。起点に使えないスキルは選べなくする */
  isFirst?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ change: [] }>()
const skill = defineModel<Skill | null>({ required: true })

const query = ref('')
/** 検索中だけ先頭の候補をハイライトする(開いた直後は選択中のスキルをハイライトする) */
const isSearching = ref(false)

const filteredCategories = computed(() => {
  const normalized = normalizeForSearch(query.value)
  if (!normalized) return skillCategories
  return skillCategories
    .map(({ name, skills }) => ({
      name,
      skills: skills.filter(({ label }) => normalizeForSearch(label).includes(normalized)),
    }))
    .filter(({ skills }) => skills.length > 0)
})

const displayName = ({ label, mp }: Skill) => `${label} ${mp === 'all' ? '全MP' : mp}`

// ElSelectは日本語の変換中に絞り込まないため、入力イベントから直接反映する
function onInput(event: Event) {
  const { value } = event.target as HTMLInputElement
  query.value = (event as InputEvent).isComposing ? trimPendingRomaji(value) : value
  isSearching.value = query.value !== ''
}
</script>

<template>
  <div @input="onInput">
    <ElSelect
      v-model="skill"
      value-key="label"
      placeholder="スキルを選択"
      no-data-text="スキルがありません"
      aria-label="スキル"
      filterable
      :default-first-option="isSearching"
      :disabled="disabled"
      :filter-method="(value: string) => { query = value }"
      @change="emit('change')"
      @visible-change="isSearching = false"
    >
      <!-- 選択中のスキルが絞り込みで外れても表示が変わらないようにする -->
      <template #label>
        {{ skill && displayName(skill) }}
      </template>
      <ElOptionGroup
        v-for="category in filteredCategories"
        :key="category.name"
        :label="category.name"
      >
        <ElOption
          v-for="option in category.skills"
          :key="option.label"
          :label="displayName(option)"
          :value="option"
          :disabled="isFirst && !option.canStart"
        />
      </ElOptionGroup>
    </ElSelect>
  </div>
</template>

<style scoped>
/* 16px未満だとiOSで入力時に画面が拡大される */
:deep(.el-select__input) {
  font-size: 16px;
}
</style>

import json from './skills.json'

export interface Skill {
  name: string
  mp: number
  /** コンボの起点にできるか */
  can_start: boolean
  /** 次のスキルの消費MPを半減させるか */
  halve_next: boolean
}

export interface SkillCategory {
  name: string
  skills: Skill[]
}

export const skillCategories: SkillCategory[] = json

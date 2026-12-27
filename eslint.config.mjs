import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  // ブラウザのコンソールに貼り付けて使うスクリプト
  ignores: ['scripts/skill-crawling.js'],
})

export default defineNuxtConfig({
  modules: ['@element-plus/nuxt', '@nuxt/eslint'],
  compatibilityDate: '2026-12-01',
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        {
          rel: 'preload',
          href: '/fonts/GenEiLateMin_min.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: '',
        },
      ],
    },
  },
})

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
      // Googleタグマネージャー。Google AnalyticsのタグはGTMの管理画面で設定する
      script: [
        { src: 'https://www.googletagmanager.com/gtm.js?id=GTM-MGG782GR', async: true },
        {
          innerHTML: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
        },
      ],
    },
  },
})

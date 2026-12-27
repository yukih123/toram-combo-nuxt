<script setup lang="ts">
import { InfoFilled, QuestionFilled } from '@element-plus/icons-vue'
import { changelog } from '~/data/changelog'
import { site } from '~/data/site'

// 更新履歴は「...」を押すまで直近3件と最初の1件だけ表示する
const RECENT_COUNT = 3
const showsAllChangelog = ref(false)
const visibleChangelog = computed(() => showsAllChangelog.value
  ? changelog
  : changelog.filter((_, index) => index < RECENT_COUNT || index === changelog.length - 1))
const isChangelogOmitted = computed(() => visibleChangelog.value.length < changelog.length)

const shareUrl = `https://twitter.com/intent/tweet?${new URLSearchParams({
  url: site.url,
  text: site.title,
  hashtags: 'トーラム',
})}`

useSeoMeta({
  title: site.title,
  description: site.description,
  googleSiteVerification: '4yaepXibXPQw-Gfcm4vc7DlDN8Hj2kLF_d5MW1NmKHQ',
  ogUrl: site.url,
  ogType: 'website',
  ogTitle: site.title,
  ogDescription: site.description,
  ogSiteName: site.title,
  ogImage: `${site.url}images/ogp_1200_630.jpg`,
  twitterCard: 'summary_large_image',
  twitterCreator: `@${site.twitter}`,
})
</script>

<template>
  <header>
    <h1>{{ site.title }}</h1>
  </header>

  <main>
    <noscript><strong>JavaScriptを有効にしてください。</strong></noscript>

    <div class="tip">
      <p>コンボのMPを計算するツールです。</p>
      <p>スキルと特殊効果を選んでください。</p>
    </div>

    <ComboForm />

    <details open>
      <summary><ElIcon><InfoFilled /></ElIcon> 使い方・注意事項</summary>
      <ul class="details-content">
        <li>コンボに組み込みたいスキルと特殊効果を選択してください。選択すると次の入力欄が表示されます。</li>
        <li>フィナウ〆などキャンセルで終わらせたい場合は、特殊効果で〆を選んでください。〆はコンボポイント1としています。</li>
        <li>執念の消費MPは状況によるので、必要MP全てをHPでまかなう(MP消費0)と仮定して計算しています。</li>
        <li>威力は特殊効果による増減です(下限-90%、上限+50%)。増減がない場合は表示されません。吸血後の血気(10秒間)は、コンボの最後まで続くと仮定して計算しています。</li>
        <li>全MPを消費するスキルについては調整中です。</li>
        <li>忍術でMPが変わるスキルについては、MP調整用スキルを使用してください。</li>
      </ul>
    </details>

    <details>
      <summary><ElIcon><QuestionFilled /></ElIcon> お問い合わせ・不具合報告</summary>
      <div class="details-content">
        <p>Twitter <a :href="`https://twitter.com/${site.twitter}`" target="_blank" rel="noopener">@{{ site.twitter }}</a> までご連絡ください。</p>
        <p>特に下記の情報をいただけると大変助かります。</p>
        <ul>
          <li>起点やコンボに使えないスキル</li>
          <li>レベルや装備でMPが変わるスキル</li>
          <li>次のスキルMPが半減するスキル</li>
          <li>計算間違い</li>
        </ul>
      </div>
    </details>

    <details>
      <summary><ElIcon><InfoFilled /></ElIcon> 更新履歴</summary>
      <div class="details-content">
        <dl>
          <template v-for="(entry, index) in visibleChangelog" :key="entry.date">
            <dt v-if="isChangelogOmitted && index === RECENT_COUNT">
              <button type="button" class="show-all" aria-label="更新履歴をすべて表示" @click="showsAllChangelog = true">...</button>
            </dt>
            <dt>{{ entry.date }}</dt>
            <dd v-for="item in entry.items" :key="item">{{ item }}</dd>
          </template>
        </dl>
      </div>
    </details>
  </main>

  <footer>
    <p><a class="tweet" :href="shareUrl" target="_blank" rel="noopener">Ｘでシェア</a></p>
    <p class="license">Icon by <a href="https://www.deviantart.com/raindropmemory" target="_blank" rel="noopener">Raindropmemory</a></p>
  </footer>
</template>

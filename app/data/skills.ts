interface SkillInput {
  name: string
  /** 同じスキルでも武器やレベルで消費MPなどが変わる場合の区別 */
  variant?: string
  /** 消費MP。'all'は全MPを消費する */
  mp: number | 'all'
  /** コンボの起点で使うときの消費MP(省略時はmpと同じ) */
  mpAtStart?: number
  /** コンボの起点以外で使うときの消費MP(省略時はmpと同じ) */
  mpAfterStart?: number
  /** コンボの最後(起点を除く)で使うときの消費MP。mpAfterStartより優先する */
  mpAtEnd?: number
  /** コンボの起点にできるか(省略時はtrue) */
  canStart?: boolean
  /** 次のスキルの消費MPを半減させるか(省略時はfalse) */
  halveNext?: boolean
}

export interface Skill extends SkillInput {
  /** 「スキル名(区別)」の表示名。全スキルで一意 */
  label: string
  canStart: boolean
  halveNext: boolean
  /** 同じコンボで何度でも使えるか(重複とみなさない) */
  repeatable: boolean
}

export interface SkillCategory {
  name: string
  skills: Skill[]
}

interface CategoryInput {
  name: string
  /** 属するスキルを同じコンボで何度でも使えるか(省略時はfalse) */
  repeatable?: boolean
  skills: SkillInput[]
}

const categories: CategoryInput[] = [
  {
    name: 'ブレードスキル',
    skills: [
      { name: 'ハンマーダウン', mp: 100 },
      { name: 'ハードヒット', mp: 100 },
      { name: 'アステュート', variant: '片手剣', mp: 100 },
      { name: 'アステュート', variant: '両手剣', mp: 200 },
      { name: 'アクセルブレード', mp: 200 },

      { name: 'クリーヴアタック', mp: 300 },
      { name: 'トリガースラッシュ', variant: '〜Lv5', mp: 300 },
      { name: 'トリガースラッシュ', variant: 'Lv6〜', mp: 200 },
      { name: 'スパイラルエアー', mp: 300 },

      { name: 'ストームブレイザー', mp: 200 },
      { name: 'ファストアタック', mp: 300 },
      { name: 'ファストアタック', variant: 'Lv10', mp: 300, halveNext: true },
      { name: 'ファストアタック', variant: '双剣', mp: 200 },
      { name: 'ファストアタック', variant: '双剣Lv10', mp: 200, halveNext: true },
      { name: 'ランページ', mp: 500 },
      { name: 'ソードテンペスト', mp: 400 },
      { name: 'ウォークライ', mp: 300 },

      { name: 'ガーディブレイド', mp: 300 },
      { name: 'メテオブレイカー', mp: 600 },
      { name: 'バスターブレード', mp: 300 },
      { name: 'バーサーク', mp: 500 },

      { name: 'オーガスラッシュ', mp: 500, halveNext: true },
      { name: 'シャットアウト', mp: 100, halveNext: true },
      { name: 'ムーンスラッシュ', mp: 400, halveNext: true },
      { name: 'オーラブレード', mp: 200, halveNext: true },
      { name: 'グラディエイト', mp: 0, canStart: false, halveNext: true },
    ],
  },
  {
    name: 'シュートスキル',
    skills: [
      { name: 'パワーシュート', mp: 100 },
      { name: 'ワンホイール', mp: 200 },
      { name: 'メーバショット', mp: 100 },
      { name: 'ハイドアタック', variant: '弓・自動弓', mp: 200 },
      { name: 'ハイドアタック', mp: 400 },

      { name: 'アローレイン', mp: 300 },
      { name: 'パライズショット', mp: 300 },
      { name: 'ハンティング・ワン', mp: 100 },

      { name: 'デストルクショット', mp: 200 },
      { name: 'スナイピング', mp: 400 },
      { name: 'スモークダスト', mp: 500 },
      { name: 'ペネトレイター', mp: 600 },

      { name: 'クロスファイア', mp: 400 },
      { name: 'クロスファイア', variant: '発射', mp: 0, canStart: false },
      { name: 'アームブレイク', mp: 700 },
      { name: 'デコイシューター', mp: 400 },
      { name: 'クイックローダー', mp: 400 },

      { name: 'ツインストーム', mp: 200, canStart: false },
      { name: 'コンクェスター', mp: 1200 },
      { name: '旋身番撃ち', mp: 300 },
      { name: 'パラボラキャノン', mp: 400 },
      { name: 'ワイドスプレッド', mp: 200 },
    ],
  },
  {
    name: 'マジックスキル',
    skills: [
      { name: '術式/アロー', mp: 100 },
      { name: '術式/ジャベリン', mp: 200 },
      { name: '術式/ウォール', mp: 200 },
      { name: 'チャージング', mp: 0, canStart: false },

      { name: '術式/ランサー', mp: 300 },
      { name: '術式/ブラスト', mp: 300 },
      { name: '術式/マジックナイフ', mp: 0, canStart: false },

      { name: '術式/イーゲル', mp: 300, halveNext: true },
      { name: '術式/インパクト', mp: 200, halveNext: true },
      { name: '術式/ストーム', mp: 400 },
      { name: 'カダルエレクシオ', mp: 200, halveNext: true },

      { name: '術式/フィナウ', mp: 1600 },
      { name: '術式/バースト', mp: 500 },
      { name: 'マキシマイザー', mp: 300 },

      { name: 'クロノスシフト', mp: 200 },
      { name: '術式/レイザー', mp: 200 },
      { name: '術式/マジックカノン', mp: 700 },
      { name: '術式/フォール', mp: 400 },
      { name: '術式結界', mp: 400 },
    ],
  },
  {
    name: 'マーシャルスキル',
    skills: [
      { name: 'スマッシュ', mp: 100 },
      { name: 'バッシュ', mp: 200 },
      { name: 'ソニックウェーブ', mp: 100 },

      { name: 'シェルブレイク', mp: 300 },
      { name: 'アースバインド', mp: 100 },

      { name: 'スライディング', mp: 100 },
      { name: 'ヘビースマッシュ', mp: 400 },
      { name: 'トライアーツ', mp: 300 },

      { name: 'チャリオット', mp: 500 },
      { name: 'ラッシュ', mp: 400 },
      { name: 'チャクラ', mp: 200 },

      { name: 'アシュラオーラ', mp: 0, canStart: false },
      { name: 'フラッシュアーツ', mp: 100 },
      { name: '化勁', mp: 100 },
      { name: '貼山靠', mp: 500 },
      { name: '震脚', mp: 300 },
      { name: '旋払', mp: 400 },
    ],
  },
  {
    name: 'ハルバードスキル',
    skills: [
      { name: 'フラッシュスタブ', mp: 100 },
      { name: 'キャノンスピア', mp: 200 },
      { name: 'デッドリースピア', mp: 100, halveNext: true },
      { name: 'クイックオーラ', mp: 0, canStart: false },

      { name: 'ドラゴンテイル', mp: 300 },
      { name: 'パニッシュレイ', mp: 0, canStart: false },
      { name: '逆境の雄叫び', mp: 100 },

      { name: 'バスターランス', mp: 100 },
      { name: 'ダイブインパクト', mp: 400 },
      { name: 'ストライクスタブ', mp: 200 },
      { name: 'ブリッツパイク', mp: 300 },

      { name: 'ドラゴントゥース', mp: 500 },
      { name: 'クロノスドライブ', mp: 400 },
      { name: 'ライトニングヘイル', mp: 200 },
      { name: '神速の捌手', mp: 100 },

      { name: 'ドラゴニックチャージ', mp: 300 },
      { name: 'ディメンジョンティル', mp: 200 },
      { name: 'トールハンマー', mp: 400 },
    ],
  },
  {
    name: 'モノノフスキル',
    skills: [
      { name: '一閃', mp: 100 },
      { name: '波動刃', mp: 100 },
      { name: '柄打ち', mp: 200 },

      { name: '三段突き', mp: 300 },
      { name: '禍断ち', mp: 300, canStart: false },
      { name: '明鏡止水', mp: 200 },

      { name: '刃弾き', mp: 100 },
      { name: '八相発破', mp: 500 },
      { name: '斬釘截鉄', mp: 400 },
      { name: '一陣の風', mp: 300 },

      { name: '天流乱星', mp: 300 },
      { name: '天流乱星', variant: 'バフ時', mp: 100 },
      { name: '画竜点睛', mp: 500 },
      { name: '怪力乱神', mp: 200 },
      { name: '颯', mp: 400 },

      { name: '霞雪月花', mp: 500 },
      { name: '無影斬', mp: 300 },
    ],
  },
  {
    name: 'デュアルソードスキル',
    skills: [
      { name: 'ツインスラッシュ', mp: 200 },
      { name: 'パリングソード', mp: 100 },
      { name: 'ステップリアクター', mp: 100 },

      { name: 'エアスライド', mp: 100 },
      { name: 'ドラグーンソード', mp: 300 },

      { name: 'ファントムレイヴ', mp: 400 },
      { name: '回り込み', variant: '〜Lv2', mp: 400 },
      { name: '回り込み', variant: '〜Lv6', mp: 300 },
      { name: '回り込み', variant: 'Lv7〜', mp: 200 },
      { name: 'フィロ･エクレール', mp: 200 },

      { name: 'シャイニングクロス', mp: 600 },
      { name: 'シュツルムリーパー', mp: 400 },
      { name: 'セイバーオーラ', mp: 900 },
      { name: 'エリアルスレイ', mp: 300, mpAfterStart: 100 },

      { name: 'エアスライサー', mp: 100 },
      { name: 'ルーナディザスター', mp: 400 },
      { name: 'ツインバスターブレード', mp: 300 },
      { name: 'アークセイバー', mp: 200 },
      { name: 'ホライゾナルカット', mp: 600, mpAtStart: 300, mpAtEnd: 0 },
      { name: 'ブレイドスティンガー', mp: 100 },
    ],
  },
  {
    name: 'クラッシャースキル',
    skills: [
      { name: '正拳突き', mp: 300 },
      { name: '呼吸法', variant: '破壊者〜Lv9', mp: 300 },
      { name: '呼吸法', variant: '破壊者Lv10', mp: 300, halveNext: true },

      { name: 'ゴリアステイクショット', mp: 500 },
      { name: 'フローティングキック', mp: 200 },
      { name: 'コンビネーション', mp: 0, canStart: false },

      { name: 'ゴッドハンド', mp: 400 },
      { name: '破壊者', mp: 100 },

      { name: 'ゲイザーシュート', mp: 300 },
      { name: 'ジオクラッシャー', mp: 800 },
    ],
  },
  {
    name: 'スプライトスキル',
    skills: [
      { name: 'オートデバイス', mp: 100 },
      { name: 'イグニッション', mp: 100 },

      { name: 'カウンターフォース', mp: 300 },
      { name: 'アルデドラク', mp: 300 },

      { name: 'クラインヒール', mp: 100 },
      { name: 'エンハンス', mp: 400 },
      { name: 'アストラルランス', mp: 500 },
      { name: 'ファクティスアルム', mp: 600 },

      { name: 'リザレクション', mp: 2000 },
      { name: 'スタビリス', mp: 700 },
      { name: 'スプライトシールド', mp: 0, canStart: false },
      { name: 'マジックバルカン', mp: 0, canStart: false },
      { name: 'スラッシュリーパー', mp: 400 },
      { name: 'スラッシュリーパー', variant: '射出', mp: 100 },

      { name: 'カタラボモス', mp: 600 },
      { name: 'レーベングランツ', mp: 400 },
    ],
  },
  {
    name: 'シールドスキル',
    skills: [
      { name: 'プロテクション', mp: 300 },
      { name: 'プロテクション', variant: '盾', mp: 100 },

      { name: 'シールドバッシュ', mp: 100 },
      { name: 'シールドアッパー', mp: 100 },
      { name: 'イージス', mp: 300 },
      { name: 'イージス', variant: '盾', mp: 100 },

      { name: 'シールドキャノン', mp: 200 },
      { name: '一対ノ盾', mp: 300 },

      { name: 'シールドリペア', mp: 200 },
      { name: 'ガーディアン', mp: 600 },

      { name: 'ベラゲルング', mp: 600 },
    ],
  },
  {
    name: 'ナイフスキル',
    skills: [
      { name: 'スローイング', variant: '〜Lv9', mp: 100, canStart: false },
      { name: 'スローイング', variant: 'Lv10', mp: 0, canStart: false },

      { name: 'スパイクダート', mp: 100 },
      { name: 'ポイズンダガー', mp: 200 },

      { name: 'ガトリングナイフ', mp: 300 },
      { name: 'ナイフコンバット', mp: 0, canStart: false },

      { name: 'フリンチナイフ', mp: 300 },

      { name: 'クレイジーダガー', mp: 200 },
      { name: 'ホイールバイト', mp: 400 },
    ],
  },
  {
    name: 'ナイトスキル',
    skills: [
      { name: 'アサルトアタック', mp: 100 },
      { name: 'プロボーク', mp: 400 },
      { name: 'ナイトスタンス', mp: 100 },

      { name: 'レイジソード', mp: 200, halveNext: true },
      { name: 'ソニックスラスト', mp: 200 },

      { name: 'Pディフェンス', mp: 100 },
      { name: 'バインドストライク', mp: 300 },
      { name: 'ルヴニール', mp: 400 },

      { name: 'ファーレス', mp: 500 },

      { name: 'ブリンクソード', mp: 200 },
      { name: 'ナイトプレッジ', mp: 500 },
    ],
  },
  {
    name: 'ハンタースキル',
    skills: [
      { name: 'キックバック', mp: 100 },
      { name: 'スリープトラップ', mp: 100 },
      { name: 'ホーミングショット', mp: 200 },

      { name: 'サンライズアロー', mp: 200 },
      { name: 'トラバサミ', mp: 200 },
      { name: 'ディテクション', mp: 300 },

      { name: 'フォースアロー', mp: 300 },
      { name: 'エクスプローシブ', mp: 400 },
      { name: 'サイクロンアロー', mp: 100 },

      { name: 'サテライトアロー', mp: 300 },
      { name: 'ブランクトラップ', mp: 300 },
      { name: 'バーティカルエア', mp: 400 },
      { name: 'マルチプルハント', mp: 200 },
      { name: 'マルチプルハント', variant: '短剣', mp: 200, halveNext: true },

      { name: 'フォーカス', mp: 600 },
      { name: 'カムフラージュ', mp: 400 },
    ],
  },
  {
    name: 'プリーストスキル',
    skills: [
      { name: 'ブレス', mp: 100 },
      { name: 'ホーリーフィスト', mp: 100 },
      { name: 'ロッドスタブ', mp: 100 },

      { name: 'グロリア', mp: 100 },
      { name: 'ホーリーライト', mp: 200 },
      { name: 'エクソシズム', mp: 200, halveNext: true },

      { name: 'エーテルコート', mp: 300 },
      { name: 'ホーリーバイブル', mp: 100 },

      { name: 'ハイネスヒール', mp: 400 },
      { name: 'プリエール', mp: 500 },
      { name: 'ネメシス', mp: 200 },

      { name: 'ホーリーグレイス', mp: 500, halveNext: true },
    ],
  },
  {
    name: 'マジックブレードスキル',
    skills: [
      { name: 'エーテルフレア', mp: 100 },
      { name: 'ドレインバリア', mp: 100 },

      { name: 'エレメントスラッシュ', mp: 200 },
      { name: 'テレポート', mp: 200 },

      { name: 'レゾナンス', mp: 0, canStart: false },
      { name: 'エンチャントソード', mp: 300 },

      { name: 'エンチャントバースト', mp: 100 },
      { name: 'フロートダッシュ', mp: 300, halveNext: true },

      { name: 'デュアルブリンガー', mp: 400 },
      { name: 'ユニオンソード', mp: 500 },
    ],
  },
  {
    name: 'ダークパワースキル',
    skills: [
      { name: 'ブラッドバイト', mp: 100 },
      { name: 'サクリファイス', mp: 100 },
      { name: '威圧の魔眼', mp: 100 },

      { name: 'ダークスティンガー', mp: 200 },
      { name: 'デーモンクロウ', mp: 400 },
      { name: '魅了の魔眼', mp: 300 },

      { name: 'レッドティアー', mp: 300 },
      { name: 'リグレット', mp: 200 },
      { name: '黒炎の魔眼', mp: 100 },

      { name: 'ソウルハント', mp: 400 },
      { name: 'エターナルナイトメア', mp: 300 },
      { name: '混沌の魔眼', mp: 500 },
    ],
  },
  {
    name: 'アサシンスキル',
    skills: [
      { name: 'アサシンスタブ', mp: 300 },
      { name: 'イベーション', mp: 200 },
      { name: 'ベノムインジェクト', mp: 100 },

      { name: 'バックステップ', mp: 100 },
      { name: 'シエラム', mp: 300 },

      { name: 'フューネヴィンデ', mp: 'all' },
      { name: 'ベノムスナッチ', mp: 200 },

      { name: 'シャドウウォーク', mp: 100 },
      { name: 'デスリセプション', mp: 300 },

      { name: 'アサルトチェイス', mp: 800 },
    ],
  },
  {
    name: 'ウィザードスキル',
    skills: [
      { name: 'ファミリア', mp: 300, canStart: false },
      { name: 'マナクリスタル', mp: 0, canStart: false },

      { name: 'ライトニング', mp: 0, canStart: false },
      { name: 'ブリザード', mp: 100 },
      { name: 'クリスタルレーザー', mp: 200 },

      { name: 'メテオストライク', mp: 300 },
      { name: 'ストーンスキン', mp: 200 },
      { name: 'オーバーリミット', mp: 100 },

      { name: 'インペリアルレイ', mp: 400 },
      { name: 'ハイファミリア', mp: 300 },

      { name: 'シフト', mp: 200 },
    ],
  },
  {
    name: 'ベアハンドスキル',
    skills: [
      { name: '集気功', mp: 'all' },
      { name: '獅子奮迅', mp: 100 },
      { name: '疾風怒涛', mp: 100 },
      { name: '回復気功', mp: 100 },

      { name: '驚天動地', mp: 100 },
    ],
  },
  {
    name: 'ニンジャスキル',
    skills: [
      { name: 'クナイ投げ', mp: 300 },
      { name: '風魔手裏剣', mp: 500 },
      { name: '火遁の術', mp: 600 },
      { name: '雷遁の術', mp: 600 },
      { name: '水遁の術', mp: 700 },
      { name: '土遁の術', mp: 600 },
      { name: '風遁の術', mp: 500 },
      { name: '分身の術', mp: 600 },
    ],
  },
  {
    name: 'パルチザンスキル',
    skills: [
      { name: 'Lブーメラン', mp: 200 },
      { name: 'ヒーリングショット', mp: 0, canStart: false },
      { name: '前線維持', mp: 100 },

      { name: 'LブーメランⅡ', mp: 100 },
      { name: '矢研ぎ', mp: 100 },

      { name: 'LブーメランⅢ', mp: 400 },
      { name: 'Nドラゴントゥース', mp: 500 },
    ],
  },
  {
    name: 'ネクロマンサースキル',
    skills: [
      { name: 'グレイヴディガー', mp: 100 },
      { name: 'トゥーム', mp: 300 },
      { name: 'ファントムミサイル', mp: 500 },

      { name: 'ブラッドスティール', mp: 400 },
      { name: 'サモンスケルトン', mp: 0, canStart: false },
      { name: 'スカルシェイカー', mp: 200 },

      { name: 'ソウルストリーム', mp: 900 },
      { name: 'デンジャーシェイク', mp: 100 },
    ],
  },
  {
    name: 'ファランクススキル',
    skills: [
      { name: 'シールドランサー', mp: 300 },

      { name: 'ガードピアース', mp: 200 },
      { name: 'アサルトランス', mp: 100 },
      { name: 'ドラゴンリープ', mp: 0, canStart: false },
      { name: 'ランパート', mp: 500 },

      { name: 'リボルバーシールド', mp: 300 },
      { name: 'パワードチャージ', mp: 500 },
      { name: 'ファトゥム', mp: 0, canStart: false },
    ],
  },
  {
    name: 'サポートスキル',
    skills: [
      { name: 'ぷちヒール', mp: 100 },
      { name: 'ライフリカバリー', mp: 300 },
      { name: 'マナリチャージ', mp: 300 },

      { name: 'リカバリー', mp: 100 },
      { name: 'ブレイブオーラ', mp: 400 },
      { name: 'マジックバリア', mp: 400 },

      { name: 'サンクチュアリ', mp: 400 },
      { name: 'ハイサイクル', mp: 500 },
      { name: 'ディジートシール', mp: 500 },

      { name: 'ヒール', mp: 300 },
      { name: 'クイックモーション', mp: 600 },
      { name: 'ハイリアクション', mp: 600 },
    ],
  },
  {
    name: 'ダンサースキル',
    skills: [
      { name: '妖精の舞', mp: 100 },
      { name: '激情の舞', mp: 200 },
      { name: '応援の舞', mp: 300 },

      { name: '鋭敏な舞', mp: 500 },
      { name: '優雅な構え', mp: 100 },

      { name: '魅惑の舞', mp: 300 },
      { name: '花鳥風月', mp: 400 },
    ],
  },
  {
    name: 'ミンストレルスキル',
    skills: [
      { name: '癒しの歌', mp: 100 },
      { name: '妖精の歌', mp: 100 },
      { name: '生命の歌', mp: 200 },

      { name: '夢幻の歌', mp: 200 },
      { name: 'ビートブラスト', mp: 0, canStart: false },
      { name: 'アドリブ', mp: 100 },

      { name: '熱情の歌', mp: 300 },
      { name: '智解の歌', mp: 300 },
    ],
  },
  {
    name: 'ゴーレムスキル',
    skills: [
      { name: 'コールゴーレム', mp: 500 },
      { name: '魔導グレネード', mp: 100 },

      { name: '凍結グレネード', mp: 200 },
      { name: 'バリアスクリーン', mp: 300 },

      { name: '閃光グレネード', mp: 300 },
    ],
  },
  {
    name: 'テイマースキル',
    skills: [
      { name: 'ペットヒール', mp: 100 },
      { name: 'ペットチャージ', mp: 300 },
    ],
  },
  {
    name: 'ツリー外スキル',
    skills: [
      { name: '鉄パイプ', mp: 0, canStart: false },
      { name: 'レトロボウガン', mp: 100 },
      { name: 'マグナム', mp: 400 },
    ],
  },
  {
    name: '調整用',
    repeatable: true,
    skills: [
      { name: 'MP 0', mp: 0, canStart: false },
      { name: 'MP 100', mp: 100 },
      { name: 'MP 200', mp: 200 },
      { name: 'MP 300', mp: 300 },
      { name: 'MP 400', mp: 400 },
      { name: 'MP 500', mp: 500 },
      { name: 'MP 600', mp: 600 },
      { name: 'MP 700', mp: 700 },
      { name: 'MP 800', mp: 800 },
      { name: 'MP 900', mp: 900 },
      { name: 'MP 1000', mp: 1000 },
      { name: 'MP 1100', mp: 1100 },
      { name: 'MP 1200', mp: 1200 },
      { name: 'MP 1300', mp: 1300 },
      { name: 'MP 1400', mp: 1400 },
      { name: 'MP 1500', mp: 1500 },
      { name: 'MP 1600', mp: 1600 },
      { name: 'MP 1700', mp: 1700 },
      { name: 'MP 1800', mp: 1800 },
      { name: 'MP 1900', mp: 1900 },
      { name: 'MP 2000', mp: 2000 },
    ],
  },
]

export const skillCategories: SkillCategory[] = categories.map(({ name, repeatable = false, skills }) => ({
  name,
  skills: skills.map(skill => ({
    canStart: true,
    halveNext: false,
    repeatable,
    ...skill,
    label: skill.variant ? `${skill.name}(${skill.variant})` : skill.name,
  })),
}))

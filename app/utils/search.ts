/** 表記ゆれ(ひらがな・カタカナ、全角・半角、大文字・小文字、空白)をなくす */
export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s/g, '')
    .replace(/[ぁ-ゖ]/g, char => String.fromCharCode(char.charCodeAt(0) + 0x60))
}

/** 変換中の文字列から、まだかなになっていない末尾のローマ字を除く(「はーｄ」→「はー」) */
export function trimPendingRomaji(text: string): string {
  return text.replace(/[a-zａ-ｚ]+$/i, '')
}

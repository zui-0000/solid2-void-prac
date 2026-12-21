import { defineSemanticTokens } from "@pandacss/dev";

// 色の役割（semantic tokens）。部品はここの名前だけを使い、preset-panda のパレット（gray.900 など）を直に書かない。
// パレットを差し替えたり、ダークモードを足したり（value を { base, _dark } にする）するときは、ここだけを変える
export const colors = defineSemanticTokens.colors({
  // 面の色
  bg: {
    // ページの地
    canvas: { value: "{colors.gray.50}" },
    // カード・入力欄・ポップアップなど、地の上に乗る面
    surface: { value: "{colors.white}" },
    // 面の上で少し沈める（表の見出し・行のホバー）
    subtle: { value: "{colors.gray.50}" },
    // ボタンなどのホバー
    muted: { value: "{colors.gray.100}" },
    // モーダルの後ろを暗くする
    backdrop: { value: "color-mix(in oklab, {colors.black} 40%, transparent)" },
  },
  // 文字・アイコンの色
  fg: {
    DEFAULT: { value: "{colors.gray.900}" },
    // ラベル・補足
    muted: { value: "{colors.gray.600}" },
    // さらに弱い補足（ふりがな・空の表示）
    subtle: { value: "{colors.gray.500}" },
    placeholder: { value: "{colors.gray.400}" },
    // accent の面の上の文字
    onAccent: { value: "{colors.white}" },
  },
  // 線の色
  border: {
    // 入力欄・ボタンの枠
    DEFAULT: { value: "{colors.gray.300}" },
    // カード・ポップアップの枠
    subtle: { value: "{colors.gray.200}" },
    // 表の行の区切り
    muted: { value: "{colors.gray.100}" },
  },
  // 主な操作・選択中・フォーカスの色
  accent: {
    DEFAULT: { value: "{colors.blue.600}" },
    hover: { value: "{colors.blue.700}" },
    // 選択中の候補の地
    subtle: { value: "{colors.blue.50}" },
    // subtle の上の文字
    fg: { value: "{colors.blue.800}" },
    // リンクの文字
    link: { value: "{colors.blue.700}" },
    // フォーカスの枠と、そのまわりのにじみ
    focusRing: { value: "{colors.blue.500}" },
    focusHalo: { value: "{colors.blue.100}" },
  },
  // 在籍の状態のバッジ
  status: {
    active: { bg: { value: "{colors.green.100}" }, fg: { value: "{colors.green.800}" } },
    onLeave: { bg: { value: "{colors.amber.100}" }, fg: { value: "{colors.amber.800}" } },
    retired: { bg: { value: "{colors.gray.200}" }, fg: { value: "{colors.gray.700}" } },
  },
});

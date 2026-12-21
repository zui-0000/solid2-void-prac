import { defineSemanticTokens } from "@pandacss/dev";

// 角丸の役割。大きい面ほど丸くする
export const radii = defineSemanticTokens.radii({
  // 候補の 1 行・アイコンのボタン
  item: { value: "{radii.sm}" },
  // 入力欄・ボタン・ポップアップ
  control: { value: "{radii.md}" },
  // カード・表
  card: { value: "{radii.lg}" },
  dialog: { value: "{radii.xl}" },
  badge: { value: "{radii.full}" },
});

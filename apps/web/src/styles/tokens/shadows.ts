import { defineSemanticTokens } from "@pandacss/dev";

// 影の役割
export const shadows = defineSemanticTokens.shadows({
  // ポップアップ（Combobox の候補など）
  popover: { value: "{shadows.lg}" },
  dialog: { value: "{shadows.2xl}" },
  // 入力欄にフォーカスがあるときのにじみ
  focusHalo: { value: "0 0 0 3px {colors.accent.focusHalo}" },
});

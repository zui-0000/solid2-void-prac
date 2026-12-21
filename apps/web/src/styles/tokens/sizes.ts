import { defineSemanticTokens } from "@pandacss/dev";

// 大きさの役割
export const sizes = defineSemanticTokens.sizes({
  // ポップアップの高さの上限。UI SDK がポップアップに付ける --available-height（入力欄から画面の端までの高さ）を超えない
  popoverMaxHeight: { value: "min(var(--available-height), 18rem)" },
});

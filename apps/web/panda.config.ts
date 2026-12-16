import { defineConfig } from "@pandacss/dev";

import { colors } from "./src/client/styles/tokens/colors";
import { radii } from "./src/client/styles/tokens/radii";
import { shadows } from "./src/client/styles/tokens/shadows";
import { sizes } from "./src/client/styles/tokens/sizes";

export default defineConfig({
  // preset-base は css() などのユーティリティと条件、preset-panda は既定のトークン（パレット・余白・角丸など）。外すと何も効かなくなる
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
  // リセット CSS を @layer reset に出す
  preflight: true,
  include: ["./src/client/**/*.{ts,tsx}"],
  exclude: [],
  // jsxFramework は付けない。Panda が作る JSX 部品（styled-system/jsx）は Solid 1 の solid-js/web を前提にしていて、
  // Solid 2（@solidjs/web）とは合わない。スタイルは css()・cva()・sva() で書く
  outdir: "styled-system",
  // コードからは #styled-system/css のように読む（package.json の imports）。Panda が読み取るときも、この名前で探す
  importMap: "#styled-system",
  // トークンのある属性（色・余白・角丸・影など）に、トークン以外の値を書くと型エラーにする。
  // どうしても生の値が要るところは [値] と書く（例: w: "[var(--anchor-width)]"）
  strictTokens: true,
  theme: {
    extend: {
      semanticTokens: { colors, radii, shadows, sizes },
    },
  },
  globalCss: {
    body: {
      bg: "bg.canvas",
      color: "fg",
      fontFamily: "system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif",
    },
  },
});

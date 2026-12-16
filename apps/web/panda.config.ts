import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  // preset-base は css() などのユーティリティと条件、preset-panda は既定のトークン。外すと何も効かなくなる
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
  preflight: true,
  include: ["./src/client/**/*.{ts,tsx}"],
  exclude: [],
  // jsxFramework は付けない。Panda が作る JSX 部品（styled-system/jsx）は Solid 1 の solid-js/web を前提にしていて、
  // Solid 2（@solidjs/web）とは合わない。スタイルは css()・cva()・sva() で書く
  outdir: "styled-system",
  // コードからは #styled-system/css のように読む（package.json の imports）。Panda が読み取るときも、この名前で探す
  importMap: "#styled-system",
  globalCss: {
    body: {
      bg: "gray.50",
      color: "gray.900",
      fontFamily: "system-ui, -apple-system, 'Hiragino Sans', 'Noto Sans JP', sans-serif",
    },
  },
});

import { defineConfig } from "vite-plus";

// *******************************************************************************************
// ワークスペース全体の lint・整形・コミット時の検査設定（アプリのビルド設定は apps/web/vite.config.ts）
// *******************************************************************************************
export default defineConfig({
  // 上から順に 1 つずつ実行する（.vite-hooks/pre-commit の --no-concurrent）。
  // 同時に実行すると、vp check --fix が書き換えている途中のファイルを、下の検査が読んでしまう
  staged: {
    "*": "vp check --fix",
    // ステージしたファイルだけでなく全体を型チェックする。contract の変更で実装が合わなくなったときも止める
    "{apps,packages}/**/*.{ts,tsx}": () => "vp run typecheck",
  },
  fmt: {
    sortImports: true,
    // Markdown 内のコード例は、書いた形のまま残す
    embeddedLanguageFormatting: "off",
    ignorePatterns: ["**/styled-system/**"],
  },
  lint: {
    ignorePatterns: ["**/styled-system/**"],
    // oxlint には Solid 用のプラグインがないので、React のルールは入れない
    plugins: ["typescript", "oxc", "vitest"],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "func-style": ["error", "expression"],
      eqeqeq: ["error", "always"],
      "prefer-const": "error",
      "no-param-reassign": ["error", { props: true }],
      "typescript/consistent-type-assertions": ["error", { assertionStyle: "never" }],
    },
    overrides: [
      {
        files: ["packages/contract/src/**", "apps/*/src/**"],
        rules: {
          // export * でまとめ直すと、1 つ読むだけで全部を読み込み、開発サーバーも遅くなる
          "oxc/no-barrel-file": ["error", { threshold: 0 }],
          "no-restricted-imports": [
            "error",
            {
              // 2 つ以上上のフォルダへの相対パスは、src からのエイリアスで書く。
              // apps/web は ~/（tsconfig の paths）、apps/server と packages/contract は #/（package.json の imports）
              patterns: [
                {
                  group: ["../../*", "../../**"],
                  message:
                    "2 つ以上上のフォルダへの相対パスは使わず、apps/web では ~/、apps/server と packages/contract では #/ から書いてください（例: ~/api/orpc、#/rpc/router）",
                },
              ],
            },
          ],
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
  },
  test: {
    // ルートの vp test では何も動かさない。Void の plugin がルートを自分のプロジェクトとみなし、ルートにファイルを作るため
    include: [],
  },
});

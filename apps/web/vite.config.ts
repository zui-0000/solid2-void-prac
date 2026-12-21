import pandacss from "@pandacss/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く
  run: {
    tasks: {
      // 出力の dist は apps/server がそのまま静的ファイルとして配る（apps/server/vite.config.ts の publicDir）
      build: "vp build",
      typecheck: "tsrs --noEmit -p tsconfig.app.json",
    },
  },
  plugins: [
    // フレームワークの plugin より前に置く（Panda のドキュメントの指定）
    pandacss(),
    solid(),
  ],
  resolve: {
    // tsconfig.app.json の paths（~/*）を、実行時の解決にも使う。tsconfig は型を、こちらはビルドと開発サーバーを受け持つ
    tsconfigPaths: true,
  },
  server: {
    // API は apps/server の開発サーバー（Void）が受け持つので、/rpc をそこへ中継する。
    // ブラウザからは同じオリジンに見えるので、本番と同じく CORS が要らない
    proxy: { "/rpc": "http://localhost:8787" },
  },
  optimizeDeps: {
    // 事前バンドルに入れると、アプリが読む @ui-sdk/core と @ui-sdk/solid が読む @ui-sdk/core が別物になり、
    // 開発サーバーで部品がエラーを投げる（UI SDK のドキュメントの指定）
    exclude: ["@ui-sdk/core"],
  },
  build: {
    // 書き換える先のブラウザ（Baseline の Newly available）。CSS もこれに合わせる（cssTarget の既定）
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});

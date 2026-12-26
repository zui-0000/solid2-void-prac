import pandacss from "@pandacss/vite";
import solid from "@solidjs/vite-plugin";
import { msw } from "msw/vite";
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
    // 開発サーバーで MSW の Service Worker を配り、virtual:msw を使えるようにする
    msw(),
  ],
  resolve: {
    // tsconfig.app.json の paths（~/ と @/）を、実行時の解決にも使う。tsconfig は型を、こちらはビルドと開発サーバーを受け持つ
    tsconfigPaths: true,
  },
  server: {
    // 画面の /rpc は MSW が受けるので、ふだんはここまで来ない（src/mocks/README.md）。
    // MSW を通らない呼び出し（curl など）を、apps/server の開発サーバー（Void）に中継する
    proxy: { "/rpc": "http://localhost:8787" },
  },
  optimizeDeps: {
    // msw() が作る virtual:msw の中で読まれるので、Vite は起動時に見つけられない。
    // 入れておかないと、初回だけ画面を開いてから事前バンドルと再読み込みが起き、白いまま止まることがある
    include: ["msw/browser"],
    // 事前バンドルに入れると、アプリが読む @ui-sdk/core と @ui-sdk/solid が読む @ui-sdk/core が別物になり、
    // 開発サーバーで部品がエラーを投げる（UI SDK のドキュメントの指定）
    exclude: ["@ui-sdk/core"],
  },
  build: {
    // 書き換える先のブラウザ（Baseline の Newly available）。CSS もこれに合わせる（cssTarget の既定）
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});

import pandacss from "@pandacss/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く。
  // run の中は変数を使わず値をそのまま書く。変数があると vp run が設定を実行し、
  // Void の plugin がルートを自分のアプリとみなして、ルートに .void を作る
  run: {
    tasks: {
      // .void/v3 は Void の plugin が読み書きするローカルの実行状態。動かすたびに書き換わるので、入力にも出力にも入れない
      build: {
        command: "vp build",
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      typecheck: "tsrs --noEmit -p tsconfig.app.json",
    },
  },
  plugins: [
    // フレームワークの plugin より前に置く（Panda のドキュメントの指定）
    pandacss(),
    solid(),
    voidPlugin(),
  ],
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

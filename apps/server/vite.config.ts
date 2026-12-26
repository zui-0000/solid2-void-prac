import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";

export default defineConfig({
  // package.json のスクリプトはキャッシュされないので、キャッシュしたいものはここにタスクとして書く。
  // run の中は変数を使わず値をそのまま書く。変数があると vp run が設定を実行し、
  // Void の plugin がルートを自分のアプリとみなして、ルートに .void を作る
  run: {
    tasks: {
      // 画面（apps/web）を先にビルドし、その出力を publicDir として Worker の静的ファイルに入れる。
      // .void/v3 は Void の plugin が読み書きするローカルの実行状態。動かすたびに書き換わるので、入力にも出力にも入れない
      build: {
        command: "vp build",
        dependsOn: ["web#build"],
        cache: {
          input: [{ auto: true }, "!.void/v3/**"],
          output: [{ auto: true }, "!.void/v3/**"],
        },
      },
      typecheck: "tsrs --noEmit -p tsconfig.json",
    },
  },
  plugins: [voidPlugin()],
  resolve: {
    // tsconfig.json の paths（~/ と @/）を、実行時の解決にも使う
    tsconfigPaths: true,
  },
  // apps/web のビルドの出力を、そのまま静的ファイルとして配る。Worker は 1 つ、画面と /rpc は同じオリジンになる
  publicDir: "../web/dist",
  server: {
    // apps/web の開発サーバーが /rpc をここへ中継する（apps/web/vite.config.ts の server.proxy）。
    // 埋まっていたら別のポートに逃げずに止める。逃げると中継先とずれて、/rpc が届かなくなる
    port: 8787,
    strictPort: true,
  },
});

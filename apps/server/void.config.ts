import { defineConfig } from "void/config";

export default defineConfig({
  // Void の規約ディレクトリ（routes/・middleware/ など）を src から読む
  sourceDir: "src",
  inference: {
    // void deploy が走らせるビルド。既定の vite build だけだと apps/web をビルドせず、古いか空の画面を上げてしまう。
    // vp run build は vite.config.ts の build タスクで、dependsOn により web#build を先に走らせる
    build: "vp run build",
  },
  routing: {
    // どのファイルにも当たらないページの URL（/users/:id など）に index.html を返し、画面の振り分けは
    // クライアントの router に任せる。Void が SPA と見なすのはバックエンドのファイルがないときだけで、
    // このアプリは src/middleware があるので、指定しないと 404 になる。/rpc が返す 404 はそのまま届く
    notFound: "single-page-application",
  },
  cloudflare: {
    // Worker の名前。書かないと package.json の name（server）になり、アカウントの中で何の Worker か分からない
    name: "solid2-void-prac",
  },
  worker: {
    // Workers の実行時の挙動をこの日付の時点に固定する。上げると、それ以降の挙動の変更が入る
    compatibility_date: "2026-02-24",
  },
});

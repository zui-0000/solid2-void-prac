import { defineConfig } from "void/config";

export default defineConfig({
  // Void の規約ディレクトリ（routes/・middleware/ など）を src/server から読み、BE のコードを src/server にまとめる
  sourceDir: "src/server",
  routing: {
    // どのファイルにも当たらないページの URL（/users/:id など）に index.html を返し、画面の振り分けは
    // クライアントの router に任せる。Void が SPA と見なすのはバックエンドのファイルがないときだけで、
    // このアプリは src/server があるので、指定しないと 404 になる。/rpc が返す 404 はそのまま届く
    notFound: "single-page-application",
  },
  worker: {
    // Workers の実行時の挙動をこの日付の時点に固定する。上げると、それ以降の挙動の変更が入る
    compatibility_date: "2026-02-24",
  },
});

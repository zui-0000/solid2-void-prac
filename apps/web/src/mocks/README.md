# ローカル Mock Server

## 開発サーバー

`vp run dev` で FE と BE が立ち上がる。開くのは <http://localhost:5173/> だけでよい。

- 画面は、いつもローカル Mock Server（MSW）と疎通する
- 本物の BE を確かめるときは、`vp run build` してから `vp run preview` を使う

## いろいろな状態の画面を見る

URL に `?scenario=<名前>` を付けると、MSW が、選んだ状態の応答を返す。コードは書き換えない。外して読み直せば元に戻る。

```text
http://localhost:5173/?scenario=user.search.error
http://localhost:5173/users/usr-001?scenario=user.find.notFound
```

- 名前は `<API>.<状態>`（例: `user.search.empty`・`user.find.slow`）
- 各 API のシナリオは、`api/` の下の、API の名前の `.` を `/` にしたフォルダの `scenarios.ts` にある（`user.search` なら `api/user/search/scenarios.ts`）
- 知らない名前を付けると、正常系で動きつつ、使える名前の一覧をコンソールに出す

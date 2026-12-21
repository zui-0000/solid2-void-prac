# 05. 開発サーバーの画面はモックの BE と話す

2026-12-22 時点（`msw` 3.0.12・`@orpc/server` 1.17.4・Vite+ 1.11.1・`void` 1.18.1）。

## 結論

| 何を           | どうしたか                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------------- |
| 開発中の画面   | いつもモックの BE と話す。ブラウザの MSW の中で oRPC を動かす（`apps/web/src/mocks/`）         |
| 本物の BE      | `vp run build` してから `vp run preview` で確かめる                                            |
| 失敗などの状態 | URL の `?scenario=<API>.<状態>` で 1 つ選ぶ。使い方は `apps/web/src/mocks/README.md`           |
| 本番への混入   | 開発のときだけ動的 import で読む。加えて lint で、`src/mocks` の外からモックを読むのを禁止する |
| Service Worker | `msw/vite` の plugin が、入れた `msw` から配る。`public/` にコピーせず、コミットもしない       |

方針は ai-chat-prac と同じにした。

## いつもモックと話す理由

画面を作るときに見たいのは、うまくいった画面だけではない。読み込み中・0 件・失敗・長い名前なども見たい。本物の BE でこれを出すには、BE のコードを一時的に書き換えることになる。モックなら URL を変えるだけで済む。

| 案                                         | 選ばなかった理由                                                                   |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| **いつもモックと話す（採用）**             | —                                                                                  |
| いつも本物の BE と話す                     | 失敗や遅い応答を自由に出せない                                                     |
| URL や環境変数で、モックと本物を切り替える | 今どちらと話しているかが分からなくなる。「直したのに変わらない」の原因探しが増える |

代わりに、開発サーバーの画面では本物の BE を確かめられない。BE を変えたら `vp run preview` で見る。

`vp run dev` は今も BE（8787）を一緒に立て、`/rpc` の中継も残してある。MSW が受けるのはブラウザの画面からの呼び出しだけなので、`curl http://localhost:5173/rpc/...` は本物の BE に届く。

## モックも契約から作る

MSW のふつうの書き方は、URL ごとに返す JSON を手で書く。oRPC でこれをすると、通信の形まで手で真似ることになり、契約が変わっても気づけない。

そこで、本物の BE と同じく契約を `implement` し、oRPC の `RPCHandler` を MSW の中で動かす。

```ts
// モックの土台。返す値が契約とずれると型エラーになる
export const os = implement(contract);

// MSW の中で oRPC の受け口を動かす
http.all("*/rpc/*", async ({ request }) => {
  const { matched, response } = await handler.handle(request, { prefix: "/rpc" });
  return matched ? response : undefined;
});
```

- 正常系は `os.router({ ... })` に集める。API を作り忘れると型エラーになる
- シナリオは、上書きしたい API だけを持つ小さな router。正常系より前に置き、持っていない API は `undefined` を返して次のハンドラに回す

## 本番のバンドルに入れない仕組み

1. `main.tsx` の `if (import.meta.env.DEV)` の中で動的 import する。本番のビルドでは `DEV` が `false` に置き換わり、中身ごと消える
2. `apps/web/src/**` から `~/mocks`・`msw`・`@orpc/server` を読むと、lint（`no-restricted-imports`）で止まる。読んでよいのは `src/mocks` の中と `main.tsx` だけ

`msw` と `@orpc/server` は、`apps/web` の `devDependencies` に入れている。

## 初回に白い画面のまま止まる問題

Vite は起動したときに、使うライブラリを探してまとめておく（事前バンドル）。ところが `msw/browser` は、`msw()` が作る `virtual:msw` の中で読まれるので、起動時には見つからない。画面を開いてから見つかり、まとめ直して画面を再読み込みする。

キャッシュ（`node_modules/.vite`）を消した状態で画面を開くと、この再読み込みのあとで要求が返らず、20 秒たっても白いままのことがあった。`apps/web/vite.config.ts` で先に教えておくと、再読み込みが起きなくなる。

```ts
optimizeDeps: { include: ["msw/browser"] },
```

| 設定           | 冷えた状態からの起動 | 再読み込み | 一覧が 20 秒以内に出た |
| -------------- | -------------------- | ---------- | ---------------------- |
| `include` なし | 4 回                 | 毎回       | 3 回                   |
| `include` あり | 10 回                | 0 回       | 10 回                  |

再読み込みのあとに要求が止まる仕組みそのものは、追いきれていない。

## FE と BE を分けてあって楽だったところ

- **型**: ai-chat-prac は 1 つの tsconfig に DOM と Workers の型が両方入るので、MSW から oRPC に渡す `Request` の型を合わせる手間があった。`apps/web` は DOM の型だけなので要らない

一方、msw の版の食い違いは、分けても消えなかった。`void` が使う `@cloudflare/workers-auth` が、テスト用の道具のために msw 2 を optional の peer に持っている。パッケージを分けても、pnpm はワークスペース全体で peer を調べる。`void` はその道具を使わないので、`pnpm-workspace.yaml` の `overrides` で msw 3 を許した。

## 確かめたこと

- ヘッドレスの Chrome で `vp run dev` の画面を操作した。一覧・次のページ・キーワード・詳細・直接表示・いない社員と、各シナリオを見て、`/rpc` はすべて Service Worker が返していた
- `vp run build` の出力（`apps/web/dist`・`apps/server/dist/client`）に、モックのデータ・シナリオ・Service Worker のファイルが入っていない
- `vp run preview` の画面は、本物の BE と話す
- `src/mocks` の外から `msw` などを読むと、lint で止まる

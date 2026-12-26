# solid2-void-prac

Solid 2 を中心にした構成が実際に動くかを確かめる、検証用のリポジトリ。お題は社内システムによくある社員検索。pnpm のモノレポで、ツールチェーンは Vite+（`vp`）を使う。FE と BE を分けた理由は `docs/04-project-layout.md`。

| 場所                | 中身                                                               |
| ------------------- | ------------------------------------------------------------------ |
| `apps/web`          | FE。Void を使わない、ただの Vite + Solid の SPA                    |
| `apps/server`       | BE。Void のアプリ（Worker）。`apps/web` のビルドの出力も一緒に配る |
| `packages/contract` | FE と BE の間の API の契約（oRPC と valibot）                      |

## コマンド

どれもリポジトリのルートで実行する。

| コマンド           | すること                                              |
| ------------------ | ----------------------------------------------------- |
| `vp install`       | 依存を入れる                                          |
| `vp run dev`       | 開発サーバー（画面はローカル Mock Server と疎通する） |
| `vp check`         | フォーマット・lint・型チェック                        |
| `vp run typecheck` | 各パッケージの型チェック                              |
| `vp run build`     | web → server の順にビルドする                         |
| `vp run preview`   | ビルドしたものを、本物の BE と一緒に確かめる          |
| `vp run deploy`    | Cloudflare にデプロイする（`void deploy`）            |

## 構成と import

- 2 つ以上上のフォルダへの相対パス（`../../`）は書かず、`src` からのエイリアスで書く。拡張子と `/index` は書かない
  - `apps/*` の `src`: `~/`（tsconfig の `paths`。例: `~/components/ui/Button`・`~/rpc/router`）
  - `packages/*` の中: `#/`（package.json の `imports`。例: `#/shared/constants/HttpMethod`）
- `apps/*` から `packages/*` は `@/` で読む（例: `@/contract`）。パッケージを足したら、使う側の `package.json` の `dependencies` と tsconfig の `paths` の両方に書く
- `apps/server` の tsconfig の `paths` には、`.void/tsconfig.json` の `paths` も写す（`extends` と混ざらず、上書きされるため）
- `apps/web` に Void を入れない。Void の設定・型・ローカルの状態は `apps/server` に閉じる
- 開発サーバーは `apps/web` が 5173、`apps/server` が 8787。ポートを変えるときは両方の `vite.config.ts` を直す

## ローカル Mock Server

使い方は `apps/web/src/mocks/README.md`、理由は `docs/05-mock-server.md`。

- 開発サーバーの画面は、いつもモックと話す。本物の BE は `vp run build` してから `vp run preview` で確かめる
- API を足したら、`apps/web/src/mocks/api/` に正常系の `handler.ts` を足す。見たい状態は `scenarios.ts` に書き、`api/scenarios.ts` に集める
- `src/mocks` の外から、モック・`msw`・`@orpc/server` を読まない（lint で止まる）

## Solid 2 で気をつけること

- Solid 1 や React の書き方をそのまま持ち込まない。`node_modules/solid-js/CHEATSHEET.md` に 2.0 の書き方と、間違えやすいところがまとまっている
- `solid-js/web` は `@solidjs/web` に、`solid-js/store` は `solid-js` に移った
- 開発中にコンソールへ出る `[ASYNC_OUTSIDE_LOADING_BOUNDARY]` などの診断は、`node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` に直し方がある

## ルーティングとデータ

仕組みと理由は `docs/03-routing-and-data.md`。

- ルートは `apps/web/src/router.ts` に 1 か所でまとめ、リンクはふつうの `<a href={paths.xxx(...)}>` で書く
- データは TanStack Query で取る。ルートの `preload` で `queryClient.prefetchQuery()` し、ページの `useQuery` と同じ `queryOptions` を使ってキャッシュのキーをそろえる
- 取得のエラーは `<Errored>` で受ける。Solid 2 版の solid-query は、失敗したクエリの `data` を読むとエラーを投げるので、`isError` で分けない。例外は、部署の候補のように開くまで `data` を読まない部品。エラーが `<Errored>` に届かないので、`isError` を見て知らせる
- ルートの `search` スキーマは、項目ごとに `v.fallback` で包む。1 つでもエラーが出ると、router はスキーマごと飛ばして生の文字列を渡す
- UI SDK の部品に URL の値を渡すときは、`createSignal(() => URL の値)` の手元のシグナルを `value` にし、`onValueChange` で書き換えてから URL に書く

## スタイル

- Panda CSS の `css()`・`cva()`・`sva()` で書き、`#styled-system/css` から読む。仕組みとトークンの決まりは `docs/02-panda-css.md`
- 色・角丸・影などは semantic tokens（`apps/web/src/styles/tokens/`）の役割の名前だけを使う。`gray.900` のような preset-panda のパレットを部品に直に書かない
- `strictTokens` が効いているので、トークンのある属性に生の値を書くと型エラーになる。`[値]` の逃げ道は最後の手段で、同じ値を 2 か所以上で使うなら semantic tokens に足す
- Panda の JSX 部品（`jsxFramework`）は使わない。Solid 1 を前提にしていて Solid 2 と合わない
- 部品の振る舞いは UI SDK（`@ui-sdk/solid`）に任せ、状態は UI SDK が付ける `data-*` 属性でスタイルを切り替える。属性の一覧は `node_modules/@ui-sdk/solid/docs/components/<部品>.md` にある

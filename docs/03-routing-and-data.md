# 03. ルーティングとデータ取得の分担

2026-12-17 時点（`@solidjs/router` 2.0.1・`@tanstack/solid-query` 6.0.0-rc.6・`void` 1.16.0）。

## 結論

| 何を                                     | 担当                                                     |
| ---------------------------------------- | -------------------------------------------------------- |
| どの URL で何を出すか・検索条件を URL に | `@solidjs/router`                                        |
| サーバーのデータの取得とキャッシュ       | TanStack Query（oRPC の `queryOptions()` を渡す）        |
| 読み込み中・エラーの表示                 | Solid 2 本体の `<Loading>`・`<Errored>`                  |
| 両者のつなぎ                             | ルートの `preload` で `queryClient.prefetchQuery()` する |

## ルーターに `@solidjs/router` を選んだ理由

| 候補                     | Solid 2 で使える版                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `@solidjs/router`        | `latest` が 2.0.1（peer は `solid-js ^2.0.0`）。安定版                                        |
| `@tanstack/solid-router` | `latest` の 1.170.44 は peer が `solid-js ^1.9.10`。Solid 2 用は `rc` タグの 2.0.0-rc.12 だけ |

`@solidjs/router` は 0.x が Solid 1 用、1.0 以降が Solid 2 用。2.0 では次のものがそろっている。

- ルートの設定オブジェクト（`createRouter({ routes })`）
- 型の付いた URL を作る `paths`
- ふつうの `<a>` で遷移する（リンク用の部品がない）
- Standard Schema（valibot など）で型を付けた検索条件

足りないものがなかったので、RC の TanStack Router は選ばなかった。

## データの取得に router の `query()` でなく TanStack Query を使う理由

`@solidjs/router` にも、データを取る `query()` がある。ただ、役割が TanStack Query と違う。

|                  | router の `query(fn, name)`                                      | TanStack Query                                     |
| ---------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| 何のためか       | 1 回の遷移の中で、同じ取得をまとめる。preload の結果を使い回す   | クライアントでサーバーのデータを長く持ち、管理する |
| データを持つ時間 | 固定（下の表）。引数は `fn` と `name` だけで、設定を渡す口がない | `staleTime`・`gcTime` をデータごとに決められる     |
| 自動で取り直す   | しない                                                           | 画面に戻ったとき・再接続したとき・一定の間隔       |
| リトライ         | ない                                                             | `retry` と待ち時間の伸ばし方                       |
| 無限スクロール   | ない                                                             | `useInfiniteQuery`                                 |
| Devtools         | ない                                                             | ある                                               |

router の `query()` がデータを持つ時間は、`node_modules/@solidjs/router/dist/data/query.js` に定数で書いてある。

| 定数              | 値             | 使われ方                                   |
| ----------------- | -------------- | ------------------------------------------ |
| `PRELOAD_TIMEOUT` | 5000（5 秒）   | preload したものや、同じ呼び出しを使い回す |
| `CACHE_TIMEOUT`   | 180000（3 分） | ブラウザの戻る・進むのとき                 |
| （掃除の間隔）    | 300000（5 分） | 使われていない古いものを消す               |

自分で遷移したときは毎回取り直す。README の preload の節にも、「データの先読みが割に合うのは、キャッシュがクリックの瞬間より長く残るとき（TanStack Query など）」とある。長く持つキャッシュは TanStack Query の役目、という切り分けになる。

読み込み中・前のデータを出したままにする・楽観的な更新などの非同期の扱いは、Solid 2 本体にある（`<Loading>`・`isPending`・`createOptimistic`・`action`）。だから、TanStack Query と比べて router 側に足りないのは、長く持つキャッシュの方針と、その設定だけ。

## ルート

`apps/web/src/router.ts` に 1 か所でまとめる。

| パス         | ページ       | preload で温めるもの                   |
| ------------ | ------------ | -------------------------------------- |
| `/`          | 社員検索     | 部署の一覧、URL の検索条件での検索結果 |
| `/users/:id` | 社員の詳細   | その社員                               |
| `*404`       | ページがない | なし                                   |

- ページは `lazy(() => import(...), { export: "名前" })` で読む。ページが `paths` を使うために `router.ts` を import するので、静的に import すると循環するから。React の `React.lazy` と違い、名前付き export をそのまま読める
- `preloadLinks: intentPreload()` で、リンクにポインターが乗ったとき・フォーカスしたとき・タッチしたときに、行き先のページのコードと preload を先に走らせる。preload は `prefetchQuery` を呼ぶので、クリックしたときにはデータがキャッシュにある
- `queryClient` は `staleTime: 30_000` にした。既定の 0 だと、preload で取ったばかりのデータも開いた瞬間に古いと見なして取り直してしまう。部署の一覧はほとんど変わらないので、`departmentListOptions()` で 10 分にしている

### preload のために `queryClient` をモジュールに置く

router は「アプリに 1 つ」の前提で、コンポーネントの外のモジュールで作る。その `preload` から呼ぶので、`queryClient` も `api/queryClient.ts` のモジュールに置いた。

Solid 2 の推奨は「状態はコンポーネントの中で作る」。ただ、これはサーバーで描くときに、リクエストをまたいで状態を共有しないためのもの。このアプリはブラウザでしか描かないので、モジュールに置いてよい。SSR を入れるときは見直す。

## 検索条件を URL に持つ

キーワード・部署・在籍・ページを URL のクエリに持つ（`/?keyword=さとう&departmentId=dep-sales&page=2`）。リロードしても、URL を人に送っても、同じ結果が出る。

### スキーマは項目ごとに `fallback` で包む

ルートの `search` に valibot のスキーマを渡すと、`useSearchParams(paths)` の値に型が付き、`page` は数値で読める（`UserSearch/searchParams.ts`）。

router は、スキーマがエラーを 1 つでも出すと、**スキーマごと飛ばして URL の生の文字列を渡す**（`dist/routing.js` の `useSearchParams`）。型の上では `page: number` なのに、`?page=abc` で文字列が届いてしまう。URL は誰でも書き換えられるので、項目ごとに `v.fallback(..., 既定値)` で包み、読めない値は既定値に読み替える。

### 入力欄の値は手元のシグナルに持つ

UI SDK の部品は、`value` を渡すと controlled になる。`onValueChange` の中ですぐ `value` を変えないと、入力を元に戻す。URL の値をそのまま `value` に渡すと、遷移が終わるまで値が変わらないので、打った文字が消える（開発中はコンソールに警告が出る）。UI SDK の `docs/state-and-events.md` にも、「URL に持つ値は、コールバックでシグナルを書き換えてから遷移する」とある。

```ts
// URL の値から作り、書き込める。URL の値が変わると（戻る・進むなど）それに戻る
const [keyword, setKeyword] = createSignal(() => search.keyword);
```

関数を渡す `createSignal` は Solid 2 の「書き込める派生」。React で言うと、props から初期値を作り、props が変わったら作り直す `useState` に近い。

### URL への書き方

- **キーワード**: 打ち終えて 300ms たってから URL に書く。`{ replace: true }` で今の履歴を置き換え、「戻る」が 1 文字ずつ戻らないようにする
- **部署・在籍・ページ**: すぐ書き、履歴を積む。「戻る」で前の条件に戻れる
- 空の値と既定値（`page` の 1）は `undefined` にして URL から消す。絞り込みを変えたら `page` も消し、1 ページ目に戻す

## 詳細ページから一覧に戻る

一覧の名前のリンクは、`state` 属性で今の検索条件を履歴に持たせる（`<a href={paths.users(id)} state={JSON.stringify({ listSearch: location.search })}>`）。詳細ページの「一覧に戻る」は、それを読んで同じ条件の一覧に戻す。URL を直接開いたときは、条件なしの一覧に戻す。

`state` は誰でも書けるので、`?` で始まるクエリの形のものだけを受け取る。`/` に `/example.com` のような値をつなぐと `//example.com` になり、別のサイトへの URL になってしまうから。

## エラーは `<Errored>` で受ける

Solid 2 版の solid-query は、取得に失敗したクエリの `data` を読むと、そのエラーを投げる（`build/index.js` の `if (status === "error" && data === undefined) throw error`）。Solid 2 では、それを `<Errored>` の境界で受ける。`isError` を見て `<Switch>` で分けると、`data` を読んだところでエラーが境界の外に漏れ、画面全体の更新が止まる（`REACTIVITY_HALTED`）。

| 場所                      | 境界                                                                             |
| ------------------------- | -------------------------------------------------------------------------------- |
| 一覧の表とページ送り      | 「検索できませんでした」と「もう一度読み込む」（`refetch()` してから `reset()`） |
| 詳細ページ                | 契約の `NOT_FOUND` なら「社員が見つかりません」、ほかは「もう一度読み込む」      |
| `App.tsx`（最後の受け皿） | ページの中で受けなかったエラー                                                   |

TanStack Query は、失敗した取得を既定で 3 回リトライする。いない社員の 404 も 3 回取り直し、画面が出るまで 7 秒ほど待たされる。400 番台は何度送っても同じなので、`queryClient` の `retry` でリトライしないようにした。

## Void で `/users/:id` を開けるようにする

Void は、バックエンドのファイル（`apps/server/src/middleware` など）がないアプリだけを SPA と見なし、どのファイルにも当たらない URL に `index.html` を返す。このアプリはバックエンドがあるので、そのままでは `/users/usr-001` を直接開くと 404 になる。

`apps/server/void.config.ts` に `routing.notFound: "single-page-application"` を書いた。`/rpc` が返す 404（存在しない社員など）は、ステータスも本文もそのまま届く。

> 気をつけること: 手元の `vp run preview` では、存在しない `/assets/*.js` にも `index.html` が 200 で返った。Void の docs では、Void のプラットフォームでは `/assets/` の下は 404 を返すとある。Cloudflare に直接デプロイしたときの挙動は、まだ確かめていない。古いタブが、デプロイで消えたチャンクを読みに行くと、JS の代わりに HTML が返る可能性がある。

## 開発中にハマったこと

- **`index.html` のスクリプトを相対パスで書いていた**: `src="./src/main.tsx"` だと、`/users/usr-001` で開いたときに `/users/src/main.tsx` を読みに行き、開発サーバーでアプリが起動しない。本番ビルドでは Vite が絶対パスに書き換えるので、`preview` では起きない。`/src/main.tsx` のように `/` から書く
- **`RUN_WITH_ANCESTOR_OWNER` の警告（開発中だけ）**: `useSearchParams` の値は、キーを初めて読んだときに、そのキーの memo を後から作る（router 2.0.1 の `dist/utils.js` の `createMemoObject`）。そのとき、呼んだ側より上の owner に memo を作るので、Solid 2 が警告する。困るのはサーバーで描いて hydration するときの ID のずれだけで、ブラウザでしか描かないこのアプリでは実害がない。router 側の実装から出ているので、こちらでは直していない
- **`ABANDONED_FLIGHTS` の警告（開発中だけ）**: 「次へ」を続けて押すと出る。前の取得が終わる前に次の条件に変わり、前の結果が捨てられたという知らせ。ページ送りでは期待どおりの挙動

## 確かめたこと

ヘッドレスの Chrome で、`vp run preview`（ビルドしたもの）と `vp run dev` の両方を操作して確かめた。

- キーワードを 1 文字ずつ速く打つと、打ち終えてから URL が 1 回だけ置き換わる（履歴は増えない）。5 件に絞られる
- 部署を選ぶと URL に載り、履歴が 1 つ増える
- 名前のリンクにポインターを乗せると、詳細ページのコードと社員のデータを先に取る。クリックしたあとは取り直さない
- 詳細ページの「一覧に戻る」で、キーワードと部署が入った一覧に戻る。ブラウザの「戻る」でも前の条件に戻る
- `/?page=2` を直接開くと 2 ページ目が出て、「次へ」「前へ」で URL の `page` が変わる
- `/?page=abc&status=zzz&keyword=高橋` は、`page` を 1、`status` をなしに読み替えて、キーワードだけで絞る
- `/users/usr-001` を直接開くと詳細が、`/users/nope` は「社員が見つかりません」が、`/foo/bar` は「ページが見つかりません」が出る
- 検索の API への通信を止めると「検索できませんでした」が出て、通信を戻して「もう一度読み込む」を押すと一覧に戻る
- 本番ビルドでは、コンソールにエラーも警告も出ない

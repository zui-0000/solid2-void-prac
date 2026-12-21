# 01. 構成の選び方（Solid 2 に対応しているか）

2026-12-17 時点の調べ。Solid 2 は 2026-11 に安定版が出たばかりで、周りのライブラリの対応にばらつきがある。

## Solid 2 に対応しているかの見分け方

記事やブログは日付も版も食い違っていたので、**npm の `peerDependencies` を正とする**。

```zsh
npm view <パッケージ> dist-tags            # どの版が latest・next・rc か
npm view <パッケージ>@<版> peerDependencies # solid-js: ^2.0.0 が入っていれば Solid 2 用
```

TS/npm でたとえると、「Solid 2 対応」は **peerDependencies に `solid-js: ^2.0.0`（と `@solidjs/web`）があるか**で決まる。`latest` が Solid 1 用のままで、Solid 2 用は `rc` や `next` のタグにだけある、ということがよくある。

## 調べた結果

| 役割            | パッケージ                        | Solid 2                        | メモ                                                                       |
| --------------- | --------------------------------- | ------------------------------ | -------------------------------------------------------------------------- |
| UI ランタイム   | `solid-js`・`@solidjs/web`        | 2.0.5（安定版）                | `latest` が 2.x                                                            |
| Vite プラグイン | `@solidjs/vite-plugin`            | 3.0.1                          | 旧 `vite-plugin-solid`（2.x）は Solid 1 用。名前ごと変わった               |
| サーバーの状態  | `@tanstack/solid-query`           | 6.0.0-rc.6 だけ                | `latest` の 5.x は Solid 1 用。`createQuery` → `useQuery` に名前が変わった |
| RPC             | `@orpc/tanstack-query`            | 関係なし                       | フレームワークに依存しない                                                 |
| RPC（Solid 用） | `@orpc/solid-query`               | 使わない                       | 下の「oRPC」を参照                                                         |
| スタイル        | `@pandacss/dev`・`@pandacss/vite` | 関係なし（JSX 部品は合わない） | 下の「Panda」を参照                                                        |

### 部品（ヘッドレス UI）

| 候補                          | Solid 2                                                  | 判定                                   |
| ----------------------------- | -------------------------------------------------------- | -------------------------------------- |
| **UI SDK**（`@ui-sdk/solid`） | 0.1.0-beta.25。Solid 2 専用（Solid 1 は非対応）          | **採用**                               |
| Kobalte（`@kobalte/core`）    | 2.1.1（安定版）                                          | 次点。部品は UI SDK より少ない         |
| Ark UI（`@ark-ui/solid`）     | `v6` ブランチは Solid 2 に移った。npm にはまだ出ていない | `6.0.0-next.1` が出たら候補になる      |
| Zag（`@zag-js/solid`）        | 2.0.0-next だけ                                          | Ark の中身。直接使うと配線を自分で書く |
| Park UI                       | なし（Ark v5 の上。2026-02 から中身の更新がない）        | 使えない                               |
| corvu                         | なし（peer が `^1.8`）                                   | 使えない                               |
| Base UI                       | 公式は React だけ。非公式の `base-ui-solid` は 0.x       | 使わない                               |

**スタイルの書き方（Panda か CSS Modules か）で、使える部品は変わらない。** ヘッドレスの部品は見た目を持たず、状態を `data-open` のような `data-*` 属性で出すので、どの書き方でもスタイルを当てられる。制約は Solid 2 への対応のほうにある。

### UI SDK を選んだ理由

- Solid 2 にはっきり対応している（ドキュメントにも「Solid 1 は非対応」とある）
- 部品が 50 以上あり、社員検索に要るもの（Combobox・Dialog・Field・Input・Pagination・Toast など）がそろっている
- 作法が Base UI とほぼ同じ（`render` prop、`data-starting-style`・`data-ending-style` での開閉アニメーション、`--anchor-width` などの CSS 変数）
- ライブラリ側の CSS は `ui-sdk` という cascade layer に入るので、Panda の層がいつも勝つ

トレードオフ: beta なので API が変わりうる。TanStack Query の RC と合わせて、プレリリースが 2 つ重なる。

## 作ってみて分かったこと

### oRPC: `@orpc/solid-query` ではなく `@orpc/tanstack-query` を使う

`@orpc/solid-query` の peer は `@tanstack/solid-query >=5.80.2`。npm の semver は範囲指定にプレリリース（`6.0.0-rc.6`）を含めないので、Solid 2 用の solid-query では peer を満たさない。

フレームワークに依存しない `@orpc/tanstack-query` で `queryOptions` を作り、solid-query の `useQuery(() => ...)` に渡せば動く（`apps/web/src/api/orpc.ts`）。

### Panda: JSX 部品は使わず、`importMap` で読む

- `jsxFramework: "solid"` で作られる JSX 部品（`styled-system/jsx`）は Solid 1 の `solid-js/web` を前提にしている。Solid 2 では使わず、`css()`・`cva()`・`sva()` で書く
- `styled-system/` は `apps/web` の直下にできる。`src` の外なので、`package.json` の `imports` に `#styled-system/*` を足し、Panda の `importMap` も同じ名前にした。Panda はこの名前で `css()` などの呼び出しを探すので、`src` の中を指す `~/`（tsconfig の `paths`）とは分けている（[04](04-project-layout.md)）

### UI SDK: `@ui-sdk/core` を事前バンドルから外す

`optimizeDeps.exclude: ["@ui-sdk/core"]` が要る。入れないと、アプリが読む `@ui-sdk/core` と `@ui-sdk/solid` が読む `@ui-sdk/core` が別物になり、開発サーバーで部品がエラーを投げる（UI SDK のドキュメントの指定）。

### Solid 2: 非同期の値は `<Loading>` の中で読む

solid-query v6 の `data` は Solid 2 の非同期の値で、届く前に読むと、読んだところで描画を待つ。`<Loading>` の境界がないと、全部そろうまで画面を何も描かず、開発中のコンソールに `[ASYNC_OUTSIDE_LOADING_BOUNDARY]` が出る。`App.tsx` で検索画面を `<Loading fallback={...}>` で包んで直した。

一度描いたあとの取り直しでは、フォールバックに戻らず前の画面を出したままにする（React の Transition に近い）。

### Void の依存: better-auth の peer

Void が使う better-auth は、Solid 向けのクライアントのために `solid-js ^1` を optional の peer に持つ。Void と Solid 2 を同じ `apps/web` に入れていたときは、この peer が食い違うので `pnpm-workspace.yaml` で許していた。FE と BE を分けてからは（[04](04-project-layout.md)）、Void を入れる `apps/server` に Solid がなく、食い違わないので、設定は消した。

## 確かめたこと

ヘッドレスの Chrome で、`vp run preview`（ビルドしたもの）と `vp run dev` の両方を操作して確かめた。

- 一覧が 10 件ずつ出て、全体が 60 件
- 部署の Combobox に「開発」と打つと候補が「開発部」に絞られ、Enter で選ぶと一覧が開発部の 8 件になる
- 「詳細」を押すと Dialog が開き、サーバーから 1 人分を取り直して出す。フォーカスが Dialog の中に移る
- Escape で閉じ、フォーカスが押した「詳細」ボタンに戻る

詳細はのちにダイアログから `/users/:id` のページに移した（[docs/03-routing-and-data.md](03-routing-and-data.md)）。上の 2 つはダイアログだったときに確かめたもの。

- `GET` と `POST` のほかのメソッドで `/rpc` を叩くと 405、存在しない社員は 404

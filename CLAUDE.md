# solid-user-search-prac

Solid 2 を中心にした構成が実際に動くかを確かめる、検証用のリポジトリ。お題は社内システムによくある社員検索。pnpm のモノレポで、ツールチェーンは Vite+（`vp`）を使う。構成は ai-chat-prac にそろえている。

| 場所                | 中身                                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| `apps/web`          | Void のアプリ。FE は `src/client/`、BE（Worker）は `src/server/` に置く |
| `packages/contract` | FE と BE の間の API の契約（oRPC と valibot）                           |

## コマンド

どれもリポジトリのルートで実行する。

| コマンド           | すること                                   |
| ------------------ | ------------------------------------------ |
| `vp install`       | 依存を入れる                               |
| `vp run dev`       | 開発サーバー（FE と BE が同じオリジン）    |
| `vp check`         | フォーマット・lint・型チェック             |
| `vp run typecheck` | 各パッケージの型チェック                   |
| `vp run build`     | 本番用にビルドする                         |
| `vp run deploy`    | Cloudflare にデプロイする（`void deploy`） |

## Solid 2 で気をつけること

- Solid 1 や React の書き方をそのまま持ち込まない。`node_modules/solid-js/CHEATSHEET.md` に 2.0 の書き方と、間違えやすいところがまとまっている
- `solid-js/web` は `@solidjs/web` に、`solid-js/store` は `solid-js` に移った
- 開発中にコンソールへ出る `[ASYNC_OUTSIDE_LOADING_BOUNDARY]` などの診断は、`node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md` に直し方がある

## スタイル

- Panda CSS の `css()`・`cva()`・`sva()` で書き、`#styled-system/css` から読む。仕組みとトークンの決まりは `docs/02-panda-css.md`
- 色・角丸・影などは semantic tokens（`apps/web/src/client/styles/tokens/`）の役割の名前だけを使う。`gray.900` のような preset-panda のパレットを部品に直に書かない
- `strictTokens` が効いているので、トークンのある属性に生の値を書くと型エラーになる。`[値]` の逃げ道は最後の手段で、同じ値を 2 か所以上で使うなら semantic tokens に足す
- Panda の JSX 部品（`jsxFramework`）は使わない。Solid 1 を前提にしていて Solid 2 と合わない
- 部品の振る舞いは UI SDK（`@ui-sdk/solid`）に任せ、状態は UI SDK が付ける `data-*` 属性でスタイルを切り替える。属性の一覧は `node_modules/@ui-sdk/solid/docs/components/<部品>.md` にある

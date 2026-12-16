# solid2-void-prac

Solid 2 を中心にした構成が実際に動くかを確かめる、検証用のリポジトリ。お題は社内システムによくある「社員検索」。

- キーワード（名前・ふりがな・メール・社員番号）、部署、在籍の状態で社員を絞り込む
- 検索条件は URL に持つ。リロードしても、URL を人に送っても同じ結果が出る
- 一覧の名前から、1 人分の詳細ページ（`/users/:id`）を開く
- データは架空の社員 60 人分の固定データ（`apps/web/src/server/data/`）

## 構成

| 役割            | 使うもの                                             | 版            |
| --------------- | ---------------------------------------------------- | ------------- |
| UI ランタイム   | Solid（`solid-js`・`@solidjs/web`）                  | 2.0.5         |
| ツールチェーン  | Vite+（`vp`）                                        | 1.10.0        |
| FE と BE の土台 | Void（Cloudflare Workers に 1 つの Worker で載せる） | 1.16.0        |
| API             | oRPC（契約から作る）と valibot                       | 1.17.3・1.6.0 |
| ルーティング    | `@solidjs/router`                                    | 2.0.1         |
| サーバーの状態  | TanStack Query（`@tanstack/solid-query`）            | 6.0.0-rc.6    |
| 部品の振る舞い  | UI SDK（`@ui-sdk/solid`、ヘッドレス）                | 0.1.0-beta.25 |
| スタイル        | Panda CSS（`@pandacss/vite`）                        | 2.7.0         |

なぜこの組み合わせにしたか、Solid 2 に対応しているかをどう確かめたかは [docs/01-stack-selection.md](docs/01-stack-selection.md) にある。ルーティングとデータ取得の分担は [docs/03-routing-and-data.md](docs/03-routing-and-data.md)。

```text
apps/web
├── src/client          FE（Solid）
│   ├── router.ts       ルートの定義（@solidjs/router）
│   ├── api             oRPC のクライアントと TanStack Query の QueryClient
│   ├── components/ui   UI SDK の部品に Panda の recipe を当てたもの
│   └── components/pages  ページ（社員検索・社員の詳細・404）
└── src/server          BE（Void の Worker）
    ├── middleware      /rpc を oRPC に渡す
    └── rpc             手続きの実装
packages/contract       FE と BE の間の API の契約
```

## セットアップ（初回のみ）

Node.js と pnpm は `vp` が用意する。

```zsh
curl -fsSL https://vite.plus | bash   # vp を入れる。終わったら新しいターミナルを開く
vp env install                        # package.json（devEngines）に書いた版の Node.js と pnpm を入れる
vp install                            # 依存を入れる。Git フックも有効になる
```

`vp install` のあとに、`void prepare`（Void の型）と `panda codegen`（`apps/web/styled-system/`）が走る。

## よく使うコマンド

コマンドはすべてリポジトリのルートで実行する。

| やりたいこと                     | コマンド           | 補足                                                    |
| -------------------------------- | ------------------ | ------------------------------------------------------- |
| 開発サーバーを起動する           | `vp run dev`       | <http://localhost:5173/>。FE と BE が同じオリジンで動く |
| 本番用にビルドする               | `vp run build`     |                                                         |
| ビルドしたものを確かめる         | `vp run preview`   | <http://localhost:4173/>。先に `vp run build` する      |
| lint + フォーマット + 型チェック | `vp check`         | `vp check --fix` で自動修正                             |
| 各パッケージの型チェック         | `vp run typecheck` |                                                         |
| Cloudflare にデプロイする        | `vp run deploy`    | 下の「デプロイ」を参照                                  |

## デプロイ

Void で Cloudflare Workers に載せる。最初の 1 回だけ、Cloudflare のアカウントにつなぐ。

```zsh
cd apps/web
vp exec void connect --platform cloudflare   # ブラウザが開くので、サインインしてアカウントを選ぶ
cd ../..
vp run deploy                                # ビルドしてアップロードする。URL が表示される
```

2 回目からは `vp run deploy` だけでよい。

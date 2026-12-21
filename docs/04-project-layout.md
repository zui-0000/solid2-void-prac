# 04. FE と BE の分け方と、import のエイリアス

2026-12-22 時点（`void` 1.16.0・Vite+ 1.10.0・TypeScript 7.0.2）。

## 結論

| 何を                | どうしたか                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| FE                  | `apps/web`。Void を使わない、ただの Vite + Solid の SPA                                            |
| BE                  | `apps/server`。Void のアプリ。`apps/web` のビルドの出力を `publicDir` として一緒に配る             |
| デプロイ            | Worker は 1 つ。画面と `/rpc` は同じオリジンなので、CORS は要らない                                |
| `apps/web` の中     | `~/`（tsconfig の `paths`）。拡張子と `/index` を書かない。例: `~/components/ui/Button`            |
| BE と契約の中       | `#/`（package.json の `imports`）。置き換え先に `.ts` を書き、拡張子なしで読む。例: `#/rpc/router` |
| `@` で始まる import | npm のパッケージだけ（`@solid2-void/contract`・`@solidjs/router` など）                            |

## 以前の形

最初は ai-chat-prac にそろえて、1 つの Void アプリ（`apps/web`）の中を `src/client` と `src/server` に分けていた。Void の docs の「SPA + API」の形で、Void の標準どおりの置き方になる。

これを分けたのは、モノレポでは `apps/web` と `apps/server` のように、アプリの単位で FE と BE を分けるほうが見慣れた形だからだ。

## Void はフォルダの構成を縛るか

ほとんど縛らない。縛りは 1 つだけで、`sourceDir`（`routes/`・`middleware/` などを読むフォルダ）は、プロジェクトの中しか指せない。`void.config.ts` のスキーマが、`/` で始まる値と `..` を含む値をはじく。

なので、`apps/web` の Void から `../server` を読む形にはできない。分けるなら、Void のプロジェクトを BE の側（`apps/server`）に置くことになる。

## 分け方の候補

| 案                                        | デプロイ                    | 開発サーバー              | 選ばなかった理由                                                         |
| ----------------------------------------- | --------------------------- | ------------------------- | ------------------------------------------------------------------------ |
| 1 つのアプリのまま（以前の形）            | Worker 1 つ                 | 1 つ                      | FE と BE が依存も tsconfig も共有する。FE から BE のコードを読めてしまう |
| **BE の Void が FE の出力も配る（採用）** | **Worker 1 つ**             | **2 つ（`/rpc` は中継）** | —                                                                        |
| FE と BE を別々にデプロイする             | 静的サイトと Worker の 2 つ | 2 つ                      | オリジンが分かれて CORS が要る。デプロイも 2 回になる                    |

採用した形は、Void の docs の「静的サイトにバックエンドを足す」（SSG の出力を Void の `publicDir` にする）と同じ仕組みを、Vite の SPA に使ったものだ。

## 分けたときの仕組み

### ビルド: web を先に、server の `publicDir` へ

```ts
// apps/server/vite.config.ts
export default defineConfig({
  run: {
    tasks: {
      build: { command: "vp build", dependsOn: ["web#build"] },
    },
  },
  publicDir: "../web/dist",
});
```

- `vp run build`（ルート）は `server#build` を呼び、`dependsOn` で先に `web#build` が走る
- server のビルドは `apps/web/dist` をそのまま `dist/client` に写す。Void が作る Worker の設定には、`not_found_handling: "single-page-application"` が入る
- Vite+ のキャッシュは、server のビルドが読んだファイル（`apps/web/dist` の中身）も入力として追う。画面を変えると server のビルドもキャッシュが外れ、古い画面を上げることはない（確かめた）

### デプロイ: `inference.build` で web のビルドを含める

`void deploy` は既定で `vite build` だけを走らせる。そのままでは `apps/web` をビルドせず、古いか空の `apps/web/dist` を上げてしまう。`apps/server/void.config.ts` で、ビルドのコマンドを `vp run build` に替えた。

```ts
inference: { build: "vp run build" },
```

Worker の名前は `cloudflare.name` で `solid2-void-prac` にした。書かないと package.json の `name`（`server`）になり、アカウントの中で何の Worker か分からない。

### 開発: 2 つの開発サーバーを立てる

`vp run dev`（ルート）は `vp run --filter web --filter server --parallel dev` で、2 つの開発サーバーを同時に立てる。

| 開発サーバー  | ポート | 役割                                                                  |
| ------------- | ------ | --------------------------------------------------------------------- |
| `apps/web`    | 5173   | 画面。ブラウザで開くのはこちら。画面の `/rpc` はモック（MSW）が受ける |
| `apps/server` | 8787   | Void（Worker）。`/rpc` を受ける                                       |

画面がモックと話す理由は `docs/05-mock-server.md`。MSW を通らない `/rpc`（curl など）は、web の Vite が 8787 に中継する。

ブラウザからは 5173 しか見えないので、本番と同じく同じオリジンで、CORS は要らない。server は `strictPort: true` にした。8787 が埋まっていると別のポートに逃げ、中継先とずれて `/rpc` が届かなくなるので、起動の時点で止める。

## 1 つにまとめた形との比較

ai-chat-prac は、1 つの Void アプリ（`apps/web`）の中を `src/client` と `src/server` に分けている。1 つの `vite.config.ts` に FE の plugin と `voidPlugin()` を並べるだけで、画面も BE も動く。

|                               | 1 つにまとめる（ai-chat-prac）                             | 分ける（このリポジトリ）                                    |
| ----------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------- |
| `vite.config.ts`              | 1 つ。FE と BE の設定が同居する                            | 2 つ。それぞれ自分の分だけ                                  |
| 開発サーバーとビルド          | 1 つずつ                                                   | 2 つずつ                                                    |
| 2 つをつなぐ設定              | 要らない                                                   | `server.proxy`・`dependsOn`・`publicDir`・`inference.build` |
| FE から BE を読ませない仕組み | dependency-cruiser のルール（`client-not-to-server` など） | パッケージが別なので、エイリアスでも依存でも届かない        |
| テスト                        | `projects` で client（jsdom）と server（node）に分ける     | それぞれの `vite.config.ts` に書ける                        |
| 型                            | 1 つの tsconfig に DOM と Workers（`void/env`）が両方入る  | FE は DOM、BE は Workers だけ                               |
| tsconfig の `paths`           | Void の生成する `paths` を上書きするので使いにくい         | `apps/web` では自由に使える（下の「エイリアス」）           |
| Void の SSR（`pages/`）       | そのまま足せる                                             | FE を Void の中に戻すことになる                             |

まとめると「境界を守る設定」が、分けると「つなぐ設定」が要る。どちらかは必ず払う。

- **まとめるのが向くとき**: 早く作りたい。Void の標準どおりに動かしたい（docs の例がそのまま使える）。SSR を使うかもしれない
- **分けるのが向くとき**: FE と BE の担当が違う。`apps/` にアプリが増える。境界を、検査の道具を足さずに守りたい

このリポジトリは今は SPA で、分けた形を試すのも目的なので、分けるほうにした。

## import のエイリアス

### `#/` に拡張子が要った理由

package.json の `imports` は Node の仕組みで、`"#/*": "./src/*"` の `*` を文字列として置き換えるだけだ。拡張子も `/index` も補わない。TypeScript もこの決まりに従うので、`#/client/api/orpc.ts` のように拡張子まで書く必要があった（`allowImportingTsExtensions`）。

拡張子と `/index` を補うのは、tsconfig の `paths` のほうだ。

### 試した書き方

`apps/web` で、拡張子と `/index` を外した import を、次の書き方で解決できるかを試した。

| 書き方                                                                     | 型チェック | ビルド   | 結果                                                                    |
| -------------------------------------------------------------------------- | ---------- | -------- | ----------------------------------------------------------------------- |
| `imports` の置き換え先を配列にする（`["./src/*.ts", "./src/*.tsx", ...]`） | 通る       | 落ちる   | TypeScript は順に試すが、Vite は先頭しか見ない                          |
| `imports` をファイルの種類やフォルダごとに分ける                           | 通る       | 通る     | ファイルの種類やフォルダが増えるたびに、キーを足すことになる            |
| `#/` のまま tsconfig の `paths` に移す                                     | 通る       | 落ちる   | Vite が `#` で始まる名前を先に `imports` として解こうとして見つからない |
| **`~/` を tsconfig の `paths` に書き、Vite は `resolve.tsconfigPaths`**    | **通る**   | **通る** | 開発サーバーでも解決できた。`vp check` の lint・整形も通る              |

`.ts` しかないパッケージなら、`imports` の置き換え先を `"./src/*.ts"` にするだけで、拡張子なしで書ける。`apps/server` と `packages/contract` はこれにした。

### `~/` を選んだ理由

- `@` で始まる名前は npm のスコープ（`@solid2-void/contract`）と見分けにくい。`~/` なら、先頭の 1 文字で自分のファイルだと分かる
- Nuxt や React Router（Remix）のひな形も `~/` を使っていて、珍しい書き方ではない
- 整形（`sortImports`）でも、ライブラリ → `#styled-system`・`~/` → `./` の順にまとまる

webpack の時代の Sass には `@import "~bootstrap"` のように `~` を node_modules の意味に使う書き方があったが、Vite にはない。このリポジトリは Panda で CSS を書くので、ぶつからない。

### `paths` を `apps/web` だけで使う理由

- **`apps/server`**: Void が生成する `.void/tsconfig.json` を `extends` していて、そこに `void/routes` などの `paths` がある。`paths` は混ざらずに丸ごと上書きされるので、自分の `paths` を書くと Void の分が消える（ai-chat-prac で `paths` をやめた理由と同じ）
- **`packages/contract`**: `apps/web` と `apps/server` は、契約をビルドせずにソースのまま読む。契約の中で `~/` を使うと、読む側の tsconfig の `paths` で解かれて、web や server の `src` を指してしまう。`imports` はパッケージごとに解かれるので、この心配がない
- **`#styled-system/*`**: `src` の外（`apps/web/styled-system/`）を指し、Panda の `importMap` もこの名前で `css()` などの呼び出しを探す。生成されるファイルは拡張子付きの `.js` なので、`imports` のままで困らない

## 確かめたこと

- `vp check`・`vp run typecheck`・`vp run build` が通る
- `apps/web/dist` を消してから `apps/server` で `vp run build`（`void deploy` が走らせるのと同じコマンド）を実行すると、web → server の順にビルドされ、画面のファイルが `apps/server/dist/client` に入る
- ヘッドレスの Chrome で、`vp run preview`（ビルドしたもの）と `vp run dev`（2 つの開発サーバー。モックを入れる前）の両方を操作した。一覧・キーワードの絞り込みと URL・詳細ページ・一覧に戻る・`/users/usr-001` の直接表示・いない社員・404 ページが動く

## まだ確かめていないこと

- Cloudflare への実際のデプロイ。手元のビルドとプレビューまでしか試していない
- `publicDir` から写した画面の JS・CSS に、Void の docs にある長期キャッシュ（`build.assetsDir` の中のハッシュ付きファイルを 1 年キャッシュする）が効くか。効かなくても動きは変わらず、キャッシュの効率だけの問題
- 開発中だけ、`/favicon.ico` が 404 になる。以前は Void の開発サーバーが受けていた。実害はない

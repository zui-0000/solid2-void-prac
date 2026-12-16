# 02. Panda CSS の仕組みとトークンの決まり

2026-12-17 時点（`@pandacss/dev` 2.7.0）。

## 全体の流れ

`apps/web/panda.config.ts` 1 か所の設定から、**型付きの関数**と **CSS** の 2 つを作る。

```text
panda.config.ts（トークン・条件・ユーティリティ・プリセット）
   │
   ├─ panda codegen ──→ styled-system/        … css()・cva()・sva() と、トークン名の型
   │                    （vp install のあとと、@pandacss/vite が保存のたびに作り直す。gitignore してある）
   │
   └─ @pandacss/vite ─→ ソースの css({...}) をビルド時に読み取り、使ったスタイルの分だけ CSS を出す
                         （実行時の CSS-in-JS はない）
```

TS/npm でたとえると、`panda.config.ts` が設計図で、`styled-system/` はそこから生成する型付きの SDK にあたる。OpenAPI から API クライアントを生成するのに近い。

## スタイルの書き方

| 関数    | 何に使うか                               | このリポジトリでの例                |
| ------- | ---------------------------------------- | ----------------------------------- |
| `css()` | その場限りのスタイル                     | 一覧のテーブル                      |
| `cva()` | 1 つの要素にバリアントを付ける           | `buttonRecipe`（`variant`・`size`） |
| `sva()` | 複数のパーツにまとめてバリアントを付ける | `comboboxRecipe`・`dialogRecipe`    |

どれも**アトミック CSS**になる。`bg: "accent"` は `.bg_accent { background: var(--colors-accent) }` という 1 プロパティのクラスになり、同じ指定はどこで書いても 1 回しか出ない。

## CSS の層

ビルドした CSS は次の順の `@layer` に分かれる。後ろほど強い。

```css
@layer ui-sdk;                                  /* 一番弱い。UI SDK が動くための最低限（styles/index.css で先に宣言） */
@layer reset, base, tokens, recipes, utilities; /* Panda */
```

| 層          | 中身                                               |
| ----------- | -------------------------------------------------- |
| `reset`     | リセット CSS（`preflight: true`）                  |
| `base`      | `globalCss`（`body` の背景・文字色・フォント）     |
| `tokens`    | トークンの CSS 変数（`:root` に置く）              |
| `recipes`   | 設定ファイルに書く config recipe 用。**今は空**    |
| `utilities` | `css()`・`cva()`・`sva()` が出すアトミックなクラス |

コードの中に書いた `cva()`・`sva()` はアトミックなクラスになり、`utilities` に入る。`panda.config.ts` の `theme.recipes`・`slotRecipes` に書く config recipe だけが、`.button--variant_solid` のようなまとまったクラスになって `recipes` に入る。

### リセット CSS

ファイルは置いていない。`preflight: true` で Panda がリセット CSS を作り、`@layer reset` に入れる。中身は modern-normalize に、`margin`・`padding` を 0 にするなどの初期化を足したもの（`box-sizing: border-box`、`border-width: 0` など）。

自分のリセットを使いたくなったら、`preflight: false` にして、自分の CSS を `@layer reset { ... }` に書く。

## トークン

### 2 段に分ける

| 段                      | どこにあるか                             | 例                                   | 部品から使うか |
| ----------------------- | ---------------------------------------- | ------------------------------------ | -------------- |
| core tokens（生の値）   | `@pandacss/preset-panda`                 | `gray.900`・`blue.600`・`md`・`lg`   | **使わない**   |
| semantic tokens（役割） | `apps/web/src/client/styles/tokens/*.ts` | `fg`・`accent`・`control`・`popover` | 使う           |

部品は**役割の名前だけ**を使う。パレットを差し替えたり、ダークモードを足したりするときに、`styles/tokens/` だけを変えれば済むようにするため。

semantic tokens は core tokens を `{colors.gray.900}` の形で参照する。CSS では変数の参照になる。

```css
--colors-fg: var(--colors-gray-900);
--colors-accent: var(--colors-blue-600);
--shadows-focus-halo: 0 0 0 3px var(--colors-accent-focus-halo);
```

### 今ある semantic tokens

| カテゴリ  | 名前                                                                                                                 | ファイル                   |
| --------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `colors`  | `bg.*`（面）・`fg.*`（文字）・`border.*`（線）・`accent.*`（主な操作・選択・フォーカス）・`status.*`（在籍のバッジ） | `styles/tokens/colors.ts`  |
| `radii`   | `item`・`control`・`card`・`dialog`・`badge`                                                                         | `styles/tokens/radii.ts`   |
| `shadows` | `popover`・`dialog`・`focusHalo`                                                                                     | `styles/tokens/shadows.ts` |
| `sizes`   | `popoverMaxHeight`                                                                                                   | `styles/tokens/sizes.ts`   |

`DEFAULT` を付けたトークンは、グループの名前だけで呼べる（`color: "fg"`、`bg: "accent"`）。

### 名前の付け方

- **値ではなく役割で付ける**。`blue` ではなく `accent`、`gray100` ではなく `bg.muted`
- 色は「何に塗るか」でグループを分ける（`bg`・`fg`・`border`）。同じ `gray.50` でも、ページの地は `bg.canvas`、表の見出しは `bg.subtle` と、役割が違えば別の名前にする
- UI SDK の CSS 変数を使った計算も、役割の名前を付けてトークンにする（`sizes.popoverMaxHeight` は `min(var(--available-height), 18rem)`）

### ダークモードを足すとき

semantic tokens の `value` を条件つきにする。部品は変えない。

```ts
fg: {
  DEFAULT: { value: { base: "{colors.gray.900}", _dark: "{colors.gray.50}" } },
},
```

## strictTokens

`strictTokens: true` にしてある。**トークンのある属性**（色・余白・大きさ・角丸・影など）に、トークン以外の値を書くと型エラーになる。

```ts
css({ color: "#333" });            // ❌ 型エラー
css({ boxShadow: "0 0 0 3px red" }); // ❌ 型エラー
css({ top: "50%" });               // ❌ 型エラー（top は spacing のトークンを取る）
css({ color: "fg.muted" });        // ✅
css({ w: "var(--anchor-width)" }); // ✅ CSS 変数はそのまま書ける
css({ w: "[37px]" });              // ✅ [ ] で囲むと、何でも書ける（逃げ道）
css({ display: "flex" });          // ✅ トークンのない属性は対象外
```

入れたときに引っかかったところと、直し方:

| 書いていたもの                                | 直したもの                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `transition: "border-color 0.15s, ..."`       | `transition: "common"`（`colors`・`opacity`・`transform` などの決まった名前。長さは 150ms） |
| `outline: "2px solid"` + `outlineOffset`      | `focusVisibleRing: "outside"` + `focusRingColor: "accent.focusRing"`                        |
| `boxShadow: "0 0 0 3px {colors.blue.100}"`    | `boxShadow: "focusHalo"`（semantic tokens に足した）                                        |
| `top: "50%"` + `translate: "-50% -50%"`       | `inset: "4"` + `m: "auto"` + `h: "fit-content"` で真ん中に置く                              |
| `scale: "0.96"`                               | `transform: "scale(0.96)"`                                                                  |
| `maxH: "min(var(--available-height), 18rem)"` | `maxH: "popoverMaxHeight"`（semantic tokens に足した）                                      |
| `opacity: 0.5`                                | `opacity: "0.5"`（トークンの名前は文字列）                                                  |

`[ ]` の逃げ道は最後の手段にする。同じ値を 2 か所以上で使うなら、semantic tokens に足す。

### strictTokens では止まらないもの

strictTokens が見るのは「トークンかどうか」だけなので、**core tokens（`gray.900` など）を部品に書いても通る**。役割の名前だけを使う、という決まりは今のところ人が守る。

機械で止めたくなったら、`src/client` の中で `styles/tokens/` の外に `"gray.900"` のようなパレットの名前を書いていないかを調べる検査（lint のタスク）を足す。

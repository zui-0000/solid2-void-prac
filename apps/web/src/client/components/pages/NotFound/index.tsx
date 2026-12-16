import { buttonRecipe } from "#/client/components/ui/Button/recipe.ts";
import { paths } from "#/client/router.ts";
import { css } from "#styled-system/css";

const styles = {
  page: css({
    maxW: "3xl",
    mx: "auto",
    px: "6",
    py: "16",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4",
    textAlign: "center",
  }),
  heading: css({ fontSize: "2xl", fontWeight: "bold", color: "fg" }),
  message: css({ color: "fg.muted" }),
};

// どのルートにも当たらない URL のページ
export const NotFoundPage = () => (
  <main class={styles.page}>
    <h1 class={styles.heading}>ページが見つかりません</h1>
    <p class={styles.message}>URL が間違っているか、ページが移動した可能性があります。</p>
    <a class={buttonRecipe({ variant: "outline" })} href={paths()}>
      社員検索に戻る
    </a>
  </main>
);

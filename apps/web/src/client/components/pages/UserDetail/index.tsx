import { ORPCError } from "@orpc/client";
import { type RouteProps, useLocation } from "@solidjs/router";
import { useQuery } from "@tanstack/solid-query";
import { Errored, Show } from "solid-js";
import * as v from "valibot";

import { orpc } from "#/client/api/orpc.ts";
import { Button } from "#/client/components/ui/Button/index.tsx";
import { buttonRecipe } from "#/client/components/ui/Button/recipe.ts";
import { StatusBadge } from "#/client/components/ui/StatusBadge/index.tsx";
import { paths } from "#/client/router.ts";
import { errorMessage } from "#/client/utils/errorMessage.ts";
import { formatDate } from "#/client/utils/formatDate.ts";
import { css } from "#styled-system/css";

// 一覧のリンクが履歴の state に入れる、一覧の検索条件（?keyword=... の部分）。
// state は誰でも書けるので、クエリ文字列の形のものだけを受け取る
const ListStateSchema = v.object({ listSearch: v.pipe(v.string(), v.regex(/^(?:\?.*)?$/)) });

// 契約で定めた NOT_FOUND（いない社員の ID）か。Errored が渡すのは unknown なので、
// 型を絞る isDefinedError ではなく instanceof と defined（契約で定めたエラーか）で見る
const isNotFound = (error: unknown) =>
  error instanceof ORPCError && error.defined && error.code === "NOT_FOUND";

const styles = {
  page: css({
    maxW: "3xl",
    mx: "auto",
    px: "6",
    py: "10",
    display: "flex",
    flexDirection: "column",
    gap: "6",
  }),
  card: css({
    display: "flex",
    flexDirection: "column",
    gap: "6",
    p: "6",
    bg: "bg.surface",
    borderWidth: "1px",
    borderColor: "border.subtle",
    borderRadius: "card",
  }),
  heading: css({ fontSize: "2xl", fontWeight: "bold", color: "fg" }),
  sub: css({ mt: "1", fontSize: "sm", color: "fg.muted" }),
  details: css({
    display: "grid",
    gridTemplateColumns: "max-content 1fr",
    columnGap: "8",
    rowGap: "3",
    fontSize: "sm",
    "& dt": { color: "fg.subtle" },
    "& dd": { color: "fg" },
  }),
  mail: css({ color: "accent.link", textDecoration: "underline" }),
  message: css({ color: "fg.subtle" }),
};

export const UserDetailPage = (props: RouteProps<"/users/:id">) => {
  const location = useLocation();
  const userQuery = useQuery(() => orpc.user.find.queryOptions({ input: { id: props.params.id } }));

  // 一覧から来たときは、その検索条件の一覧に戻す。URL を直接開いたときは条件なしの一覧に戻す
  const backHref = () => {
    const state = v.safeParse(ListStateSchema, location.state);
    return `${paths()}${state.success ? state.output.listSearch : ""}`;
  };

  return (
    <main class={styles.page}>
      <div>
        <a class={buttonRecipe({ variant: "ghost", size: "sm" })} href={backHref()}>
          ← 一覧に戻る
        </a>
      </div>

      <section class={styles.card}>
        {/* Solid 2 版の solid-query は、取得に失敗したクエリの data を読むとそのエラーを投げる。
            Solid 2 ではエラーを Errored の境界で受け、isError で分けない */}
        <Errored
          fallback={(error, reset) => (
            <Show
              when={isNotFound(error())}
              fallback={
                <>
                  <h1 class={styles.heading}>社員を読み込めませんでした</h1>
                  <p class={styles.message} role="alert">
                    {errorMessage(error())}
                  </p>
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        void userQuery.refetch();
                        reset();
                      }}
                    >
                      もう一度読み込む
                    </Button>
                  </div>
                </>
              }
            >
              <h1 class={styles.heading}>社員が見つかりません</h1>
              <p class={styles.message}>
                退職などで削除されたか、URL が間違っている可能性があります。
              </p>
            </Show>
          )}
        >
          <Show when={userQuery.data}>
            {(user) => (
              <>
                <hgroup>
                  <h1 class={styles.heading}>{user().name}</h1>
                  <p class={styles.sub}>
                    {user().nameKana} ・ {user().employeeNumber}
                  </p>
                </hgroup>
                <dl class={styles.details}>
                  <dt>部署</dt>
                  <dd>{user().department.name}</dd>
                  <dt>役職</dt>
                  <dd>{user().title || "—"}</dd>
                  <dt>在籍</dt>
                  <dd>
                    <StatusBadge status={user().status} />
                  </dd>
                  <dt>メール</dt>
                  <dd>
                    <a class={styles.mail} href={`mailto:${user().email}`}>
                      {user().email}
                    </a>
                  </dd>
                  <dt>入社日</dt>
                  <dd>{formatDate(user().joinedOn)}</dd>
                </dl>
              </>
            )}
          </Show>
        </Errored>
      </section>
    </main>
  );
};

import { useQuery } from "@tanstack/solid-query";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  type createDialogController,
} from "@ui-sdk/solid/dialog";
import type { UserId } from "@user-search/contract";
import { Match, Show, Switch } from "solid-js";

import { orpc } from "#/client/api/orpc.ts";
import { formatDate } from "#/client/components/pages/UserSearch/utils/formatDate.ts";
import { buttonRecipe } from "#/client/components/ui/Button/recipe.ts";
import { dialogRecipe } from "#/client/components/ui/Dialog/recipe.ts";
import { css } from "#styled-system/css";

import { StatusBadge } from "../StatusBadge";

type Props = {
  // 一覧の各行の「詳細」ボタン（DialogTrigger）とつなぐ。開いたボタンの payload が社員の ID
  controller: ReturnType<typeof createDialogController<UserId>>;
};

const detailListClass = css({
  display: "grid",
  gridTemplateColumns: "max-content 1fr",
  columnGap: "6",
  rowGap: "3",
  fontSize: "sm",
  "& dt": { color: "gray.500" },
  "& dd": { color: "gray.900" },
});

// 社員の詳細。開いた行の ID で、サーバーから 1 人分を取り直して出す
const UserDetail = (props: { id: UserId }) => {
  const classes = dialogRecipe();
  const userQuery = useQuery(() => orpc.user.find.queryOptions({ input: { id: props.id } }));

  return (
    <Switch>
      <Match when={userQuery.isPending}>
        <DialogTitle class={classes.title}>読み込み中…</DialogTitle>
      </Match>
      <Match when={userQuery.isError}>
        <DialogTitle class={classes.title}>社員を読み込めませんでした</DialogTitle>
        <DialogDescription class={classes.description}>
          {userQuery.error?.message}
        </DialogDescription>
      </Match>
      <Match when={userQuery.data}>
        {(user) => (
          <>
            <div class={classes.header}>
              <DialogTitle class={classes.title}>{user().name}</DialogTitle>
              <DialogDescription class={classes.description}>
                {user().nameKana} ・ {user().employeeNumber}
              </DialogDescription>
            </div>
            <dl class={detailListClass}>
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
                <a
                  class={css({ color: "blue.700", textDecoration: "underline" })}
                  href={`mailto:${user().email}`}
                >
                  {user().email}
                </a>
              </dd>
              <dt>入社日</dt>
              <dd>{formatDate(user().joinedOn)}</dd>
            </dl>
          </>
        )}
      </Match>
    </Switch>
  );
};

export const UserDetailDialog = (props: Props) => {
  const classes = dialogRecipe();
  return (
    <Dialog controller={props.controller}>
      <DialogBackdrop class={classes.backdrop} />
      <DialogContent<UserId> class={classes.content}>
        {(state) => (
          <>
            <Show when={state.payload}>{(id) => <UserDetail id={id()} />}</Show>
            <div class={classes.footer}>
              <DialogClose class={buttonRecipe({ variant: "outline" })}>閉じる</DialogClose>
            </div>
            <DialogClose class={classes.close} aria-label="閉じる">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </DialogClose>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

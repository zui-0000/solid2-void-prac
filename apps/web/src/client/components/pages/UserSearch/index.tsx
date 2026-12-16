import type { UserId } from "@solid2-void/contract";
import { keepPreviousData, useQuery } from "@tanstack/solid-query";
import { createDialogController, DialogTrigger } from "@ui-sdk/solid/dialog";
import { createMemo, createSignal, For, Show } from "solid-js";

import { orpc } from "#/client/api/orpc.ts";
import { Button } from "#/client/components/ui/Button/index.tsx";
import { buttonRecipe } from "#/client/components/ui/Button/recipe.ts";
import { Combobox } from "#/client/components/ui/Combobox/index.tsx";
import { TextField } from "#/client/components/ui/TextField/index.tsx";
import { css } from "#styled-system/css";

import { StatusBadge } from "./components/StatusBadge";
import { UserDetailDialog } from "./components/UserDetailDialog";
import { isUserStatus, statusOptions } from "./utils/statusLabel";

const PAGE_SIZE = 10;

const styles = {
  page: css({
    maxW: "5xl",
    mx: "auto",
    px: "6",
    py: "10",
    display: "flex",
    flexDirection: "column",
    gap: "6",
  }),
  heading: css({ fontSize: "2xl", fontWeight: "bold", color: "fg" }),
  filters: css({
    display: "grid",
    gridTemplateColumns: { base: "1fr", md: "2fr 1fr 1fr" },
    gap: "4",
    p: "5",
    bg: "bg.surface",
    borderWidth: "1px",
    borderColor: "border.subtle",
    borderRadius: "card",
  }),
  tableWrap: css({
    bg: "bg.surface",
    borderWidth: "1px",
    borderColor: "border.subtle",
    borderRadius: "card",
    overflowX: "auto",
    transition: "opacity",
    "&[data-fetching]": { opacity: "0.6" },
  }),
  table: css({
    w: "full",
    fontSize: "sm",
    borderCollapse: "collapse",
    "& th": {
      textAlign: "left",
      fontWeight: "medium",
      color: "fg.muted",
      bg: "bg.subtle",
      px: "4",
      py: "3",
      borderBottomWidth: "1px",
      borderColor: "border.subtle",
      whiteSpace: "nowrap",
    },
    "& td": {
      px: "4",
      py: "3",
      borderBottomWidth: "1px",
      borderColor: "border.muted",
      verticalAlign: "middle",
    },
    "& tbody tr:last-child td": { borderBottomWidth: "0" },
    "& tbody tr:hover": { bg: "bg.subtle" },
  }),
  name: css({ fontWeight: "medium", color: "fg" }),
  kana: css({ fontSize: "xs", color: "fg.subtle" }),
  message: css({ px: "4", py: "10", textAlign: "center", color: "fg.subtle" }),
  footer: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "sm",
    color: "fg.muted",
  }),
  pager: css({ display: "flex", alignItems: "center", gap: "2" }),
};

export const UserSearchPage = () => {
  const [keyword, setKeyword] = createSignal("");
  const [departmentId, setDepartmentId] = createSignal<string | null>(null);
  const [status, setStatus] = createSignal<string | null>(null);
  const [page, setPage] = createSignal(1);

  // 絞り込みを変えたら 1 ページ目に戻す
  const updateFilter =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  const departmentsQuery = useQuery(() => orpc.department.list.queryOptions());
  const departmentOptions = createMemo(() =>
    (departmentsQuery.data ?? []).map((department) => ({
      value: department.id,
      label: department.name,
    })),
  );

  const searchQuery = useQuery(() => {
    const currentStatus = status();
    return orpc.user.search.queryOptions({
      input: {
        keyword: keyword(),
        departmentId: departmentId() ?? undefined,
        status: currentStatus !== null && isUserStatus(currentStatus) ? currentStatus : undefined,
        page: page(),
        pageSize: PAGE_SIZE,
      },
      // 条件を変えて取り直すあいだ、前の結果を出したままにする
      placeholderData: keepPreviousData,
    });
  });

  const totalPages = createMemo(() =>
    Math.max(1, Math.ceil((searchQuery.data?.total ?? 0) / PAGE_SIZE)),
  );
  const detailDialog = createDialogController<UserId>();

  return (
    <main class={styles.page}>
      <h1 class={styles.heading}>社員検索</h1>

      <section class={styles.filters} aria-label="検索条件">
        <TextField
          label="キーワード"
          name="keyword"
          placeholder="名前・ふりがな・メール・社員番号"
          value={keyword()}
          onInput={updateFilter(setKeyword)}
        />
        <Combobox
          label="部署"
          placeholder="すべての部署"
          options={departmentOptions()}
          value={departmentId()}
          onValueChange={updateFilter(setDepartmentId)}
          emptyText="該当する部署がありません"
        />
        <Combobox
          label="在籍"
          placeholder="すべて"
          options={statusOptions}
          value={status()}
          onValueChange={updateFilter(setStatus)}
        />
      </section>

      <div class={styles.tableWrap} data-fetching={searchQuery.isFetching ? "" : undefined}>
        <table class={styles.table}>
          <thead>
            <tr>
              <th scope="col">社員番号</th>
              <th scope="col">氏名</th>
              <th scope="col">部署</th>
              <th scope="col">役職</th>
              <th scope="col">在籍</th>
              <th scope="col">
                <span class={css({ srOnly: true })}>操作</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <For each={searchQuery.data?.items ?? []}>
              {(user) => (
                <tr>
                  <td>{user.employeeNumber}</td>
                  <td>
                    <div class={styles.name}>{user.name}</div>
                    <div class={styles.kana}>{user.nameKana}</div>
                  </td>
                  <td>{user.department.name}</td>
                  <td>{user.title || "—"}</td>
                  <td>
                    <StatusBadge status={user.status} />
                  </td>
                  <td>
                    <DialogTrigger
                      controller={detailDialog}
                      payload={user.id}
                      class={buttonRecipe({ variant: "ghost", size: "sm" })}
                      aria-label={`${user.name}の詳細`}
                    >
                      詳細
                    </DialogTrigger>
                  </td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <Show when={searchQuery.isError}>
          <p class={styles.message} role="alert">
            検索できませんでした: {searchQuery.error?.message}
          </p>
        </Show>
        <Show when={searchQuery.isSuccess && searchQuery.data?.total === 0}>
          <p class={styles.message}>条件に合う社員がいません</p>
        </Show>
      </div>

      <div class={styles.footer}>
        <span aria-live="polite">{searchQuery.data ? `${searchQuery.data.total} 件` : ""}</span>
        <div class={styles.pager}>
          <Button
            variant="outline"
            size="sm"
            disabled={page() <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            前へ
          </Button>
          <span>
            {page()} / {totalPages()}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page() >= totalPages()}
            onClick={() => setPage((p) => p + 1)}
          >
            次へ
          </Button>
        </div>
      </div>

      <UserDetailDialog controller={detailDialog} />
    </main>
  );
};

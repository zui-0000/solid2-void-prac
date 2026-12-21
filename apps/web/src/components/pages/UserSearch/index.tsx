import { useLocation, useSearchParams } from "@solidjs/router";
import { keepPreviousData, useQuery } from "@tanstack/solid-query";
import { createMemo, createSignal, Errored, For, onSettled, Show } from "solid-js";

import { css } from "#styled-system/css";
import { orpc } from "~/api/orpc";
import { departmentListOptions } from "~/api/queries";
import { Button } from "~/components/ui/Button";
import { Combobox } from "~/components/ui/Combobox";
import { StatusBadge } from "~/components/ui/StatusBadge";
import { TextField } from "~/components/ui/TextField";
import { paths } from "~/router";
import { errorMessage } from "~/utils/errorMessage";
import { isUserStatus, statusOptions } from "~/utils/userStatus";

import { toSearchUsersInput, USER_SEARCH_PAGE_SIZE } from "./searchParams";

// キーワードを打ち終えたと見なすまでの時間
const KEYWORD_DEBOUNCE_MS = 300;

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
  filterField: css({ display: "flex", flexDirection: "column", gap: "2" }),
  filterError: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "2",
    fontSize: "sm",
    color: "fg.muted",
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
  name: css({
    fontWeight: "medium",
    color: "accent.link",
    textDecoration: "underline",
    textUnderlineOffset: "2px",
    borderRadius: "item",
    focusVisibleRing: "outside",
    focusRingColor: "accent.focusRing",
  }),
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
  retry: css({ display: "flex", justifyContent: "center", pb: "8" }),
};

export const UserSearchPage = () => {
  // 検索条件は URL に持つ。リロードしても、URL を人に送っても同じ結果が出る。
  // paths（ルートの型）を渡すと、ルートの search スキーマを通した値（page は数値）で読める
  const [search, setSearch] = useSearchParams(paths);
  const location = useLocation();

  // 入力欄に出す値は手元のシグナルに持ち、変わったらすぐ書き換えてから URL に書く。
  // URL の値をそのまま渡すと、遷移が終わるまで入力欄が古い値のままになる（UI SDK が開発時に警告する）。
  // 関数を渡した createSignal は書き込めるうえに、URL の値が変わると（戻る・進むなど）それに戻る
  const [keyword, setKeyword] = createSignal(() => search.keyword);
  const [departmentId, setDepartmentId] = createSignal(() => search.departmentId ?? null);
  const [status, setStatus] = createSignal(() => search.status ?? null);

  // キーワードは打ち終えてから URL に書き、1 文字ごとに検索しない
  let keywordTimer: ReturnType<typeof setTimeout> | undefined;
  onSettled(() => () => clearTimeout(keywordTimer));
  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    clearTimeout(keywordTimer);
    keywordTimer = setTimeout(() => {
      // 打つたびに履歴を積むと「戻る」が 1 文字ずつ戻るので、今の履歴を置き換える。
      // 空や既定値のキーは undefined にして URL から消す。絞り込みを変えたら page も消して 1 ページ目に戻す
      setSearch({ keyword: value || undefined, page: undefined }, { replace: true });
    }, KEYWORD_DEBOUNCE_MS);
  };
  const handleDepartmentChange = (value: string | null) => {
    setDepartmentId(value);
    setSearch({ departmentId: value ?? undefined, page: undefined });
  };
  const handleStatusChange = (value: string | null) => {
    const next = value !== null && isUserStatus(value) ? value : null;
    setStatus(next);
    setSearch({ status: next ?? undefined, page: undefined });
  };

  const departmentsQuery = useQuery(() => departmentListOptions());
  // 候補は欄を開くまで読まれず、失敗しても Errored に届かない。一覧は使えるので、isError を見て欄の下で知らせる
  const departmentOptions = createMemo(() =>
    (departmentsQuery.isError ? [] : (departmentsQuery.data ?? [])).map((department) => ({
      value: department.id,
      label: department.name,
    })),
  );

  const searchQuery = useQuery(() =>
    orpc.user.search.queryOptions({
      input: toSearchUsersInput(search),
      // 条件を変えて取り直すあいだ、前の結果を出したままにする
      placeholderData: keepPreviousData,
    }),
  );

  const totalPages = createMemo(() =>
    Math.max(1, Math.ceil((searchQuery.data?.total ?? 0) / USER_SEARCH_PAGE_SIZE)),
  );
  // page は URL から消すと既定値の 1 になる
  const goToPage = (page: number) => setSearch({ page: page > 1 ? page : undefined });
  // 詳細ページの「一覧に戻る」で今の検索条件に戻れるよう、履歴の state に持たせる
  const detailLinkState = () => JSON.stringify({ listSearch: location.search });

  return (
    <main class={styles.page}>
      <h1 class={styles.heading}>社員検索</h1>

      <section class={styles.filters} aria-label="検索条件">
        <TextField
          label="キーワード"
          name="keyword"
          placeholder="名前・ふりがな・メール・社員番号"
          value={keyword()}
          onValueChange={handleKeywordChange}
        />
        <div class={styles.filterField}>
          <Combobox
            label="部署"
            placeholder="すべての部署"
            options={departmentOptions()}
            value={departmentId()}
            onValueChange={handleDepartmentChange}
            emptyText="該当する部署がありません"
          />
          <Show when={departmentsQuery.isError}>
            <div class={styles.filterError} role="alert">
              部署を読み込めませんでした
              <Button variant="outline" size="sm" onClick={() => void departmentsQuery.refetch()}>
                再読み込み
              </Button>
            </div>
          </Show>
        </div>
        <Combobox
          label="在籍"
          placeholder="すべて"
          options={statusOptions}
          value={status()}
          onValueChange={handleStatusChange}
        />
      </section>

      {/* Solid 2 版の solid-query は、取得に失敗したクエリの data を読むとそのエラーを投げる。
          Solid 2 ではエラーを Errored の境界で受け、isError で分けない */}
      <Errored
        fallback={(error, reset) => (
          <div class={styles.tableWrap} role="alert">
            <p class={styles.message}>検索できませんでした: {errorMessage(error())}</p>
            <div class={styles.retry}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void searchQuery.refetch();
                  reset();
                }}
              >
                もう一度読み込む
              </Button>
            </div>
          </div>
        )}
      >
        <div class={styles.tableWrap} data-fetching={searchQuery.isFetching ? "" : undefined}>
          <table class={styles.table}>
            <thead>
              <tr>
                <th scope="col">社員番号</th>
                <th scope="col">氏名</th>
                <th scope="col">部署</th>
                <th scope="col">役職</th>
                <th scope="col">在籍</th>
              </tr>
            </thead>
            <tbody>
              <For each={searchQuery.data?.items ?? []}>
                {(user) => (
                  <tr>
                    <td>{user.employeeNumber}</td>
                    <td>
                      <a class={styles.name} href={paths.users(user.id)} state={detailLinkState()}>
                        {user.name}
                      </a>
                      <div class={styles.kana}>{user.nameKana}</div>
                    </td>
                    <td>{user.department.name}</td>
                    <td>{user.title || "—"}</td>
                    <td>
                      <StatusBadge status={user.status} />
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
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
              disabled={search.page <= 1}
              onClick={() => goToPage(search.page - 1)}
            >
              前へ
            </Button>
            <span>
              {search.page} / {totalPages()}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={search.page >= totalPages()}
              onClick={() => goToPage(search.page + 1)}
            >
              次へ
            </Button>
          </div>
        </div>
      </Errored>
    </main>
  );
};

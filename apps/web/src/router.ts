import { createRouter, defineRoute, intentPreload } from "@solidjs/router";
import { lazy } from "solid-js";
import * as v from "valibot";

import { orpc } from "~/api/orpc";
import { departmentListOptions } from "~/api/queries";
import { queryClient } from "~/api/queryClient";
import {
  toSearchUsersInput,
  userSearchParamsSchema,
} from "~/components/pages/UserSearch/searchParams";

// ページは lazy で読む。ページが paths を import するので、静的に import すると循環する。
// リンクの先読み（preloadLinks）で、クリックより前にページのコードも読み込まれる
const UserSearchPage = lazy(() => import("~/components/pages/UserSearch"), {
  export: "UserSearchPage",
});
const UserDetailPage = lazy(() => import("~/components/pages/UserDetail"), {
  export: "UserDetailPage",
});
const NotFoundPage = lazy(() => import("~/components/pages/NotFound"), {
  export: "NotFoundPage",
});

// データの取得とキャッシュは TanStack Query に任せ、router はどの URL で何を出すかだけを決める。
// 両者は preload でつなぐ。リンクに乗ったときや遷移したときに、行き先のデータを prefetchQuery で温めておく
export const Router = createRouter({
  routes: [
    {
      path: "/",
      component: UserSearchPage,
      search: userSearchParamsSchema,
      preload: ({ location }) => {
        void queryClient.prefetchQuery(departmentListOptions());
        void queryClient.prefetchQuery(
          orpc.user.search.queryOptions({
            input: toSearchUsersInput(v.parse(userSearchParamsSchema, location.query)),
          }),
        );
      },
    },
    defineRoute({
      path: "/users/:id",
      component: UserDetailPage,
      preload: ({ params }) => {
        void queryClient.prefetchQuery(orpc.user.find.queryOptions({ input: { id: params.id } }));
      },
    }),
    { path: "*404", component: NotFoundPage },
  ],
  // ポインターが乗ったとき・フォーカスしたとき・タッチしたときに、コードとデータを先読みする
  preloadLinks: intentPreload(),
});

export const { paths } = Router;

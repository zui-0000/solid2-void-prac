import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import { Loading } from "solid-js";

import { UserSearchPage } from "#/client/components/pages/UserSearch/index.tsx";
import { css } from "#styled-system/css";

const fallbackClass = css({ p: "10", textAlign: "center", color: "fg.subtle" });

export const App = () => {
  // コンテキストに置く値は、コンポーネントの中で作る（Solid 2 の推奨。サーバーで描くときにリクエストをまたがない）
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {/* Solid 2 では、まだ届いていない非同期の値（useQuery の data）を読むと、読んだところで描画を待つ。
          待つあいだに出すものを Loading で決める。境界がないと、全部そろうまで何も描かない（ASYNC_OUTSIDE_LOADING_BOUNDARY）。
          一度描いたあとの取り直しでは、フォールバックに戻らず前の画面を出したままにする */}
      <Loading fallback={<p class={fallbackClass}>読み込み中…</p>}>
        <UserSearchPage />
      </Loading>
    </QueryClientProvider>
  );
};

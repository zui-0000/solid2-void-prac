import { QueryClientProvider } from "@tanstack/solid-query";
import { Errored, Loading } from "solid-js";

import { queryClient } from "#/client/api/queryClient.ts";
import { Router } from "#/client/router.ts";
import { errorMessage } from "#/client/utils/errorMessage.ts";
import { css } from "#styled-system/css";

const fallbackClass = css({ p: "10", textAlign: "center", color: "fg.subtle" });

export const App = () => (
  <QueryClientProvider client={queryClient}>
    <Router>
      {(props) => (
        // ページの中で受け止めなかったエラーの最後の受け皿。ないと、画面全体の更新が止まる（REACTIVITY_HALTED）
        <Errored
          fallback={(error) => (
            <p class={fallbackClass} role="alert">
              問題が起きました: {errorMessage(error())}
            </p>
          )}
        >
          {/* Solid 2 では、まだ届いていない非同期の値（useQuery の data や lazy のページ）を読むと、読んだところで描画を待つ。
              待つあいだに出すものを Loading で決める。境界がないと、全部そろうまで何も描かない（ASYNC_OUTSIDE_LOADING_BOUNDARY）。
              一度描いたあとの取り直しや遷移では、フォールバックに戻らず前の画面を出したままにする */}
          <Loading fallback={<p class={fallbackClass}>読み込み中…</p>}>{props.children}</Loading>
        </Errored>
      )}
    </Router>
  </QueryClientProvider>
);

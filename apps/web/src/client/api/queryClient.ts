import { ORPCError } from "@orpc/client";
import { QueryClient } from "@tanstack/solid-query";

// ルートの preload（router.ts）からキャッシュを温めるので、コンポーネントの外のモジュールに置く。
// Solid 2 の推奨は「状態はコンポーネントの中で作る」だが、それはサーバーで描くときに
// リクエストをまたいで共有しないため。このアプリはブラウザでしか描かないので、ここに置いてよい
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // preload で取ったデータを、画面を開いたときにそのまま使う。
      // 0（既定）だと、開いた瞬間に古いと見なして取り直してしまう
      staleTime: 30_000,
      // 400 番台（入力の誤り・見つからないなど）は何度送っても同じなので、取り直さない。
      // 既定は 3 回で、いない社員の画面が出るまで 7 秒ほど待たされる
      retry: (failureCount, error) =>
        !(error instanceof ORPCError && error.status >= 400 && error.status < 500) &&
        failureCount < 3,
    },
  },
});

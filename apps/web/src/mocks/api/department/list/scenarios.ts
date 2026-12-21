import { ORPCError } from "@orpc/server";

import { os } from "~/mocks/utils/orpcImplementer";

import type { handler } from "./handler";

// この API のシナリオだけを書ける。別の API の実装を入れると型エラーになる
export const scenarios = {
  error: os.department.list.handler(() => {
    throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "部署を読み込めませんでした" });
  }),
} satisfies Record<string, typeof handler>;

import { ORPCError } from "@orpc/server";
import { delay } from "msw";

import { os } from "~/mocks/utils/orpcImplementer";

import { users } from "../data";
import type { handler } from "./handler";

// この API のシナリオだけを書ける。別の API の実装を入れると型エラーになる
export const scenarios = {
  slow: os.user.find.handler(async ({ input, errors }) => {
    await delay(2000);
    const user = users.find((candidate) => candidate.id === input.id);
    if (!user) throw errors.NOT_FOUND();
    return user;
  }),
  // 契約に書いたエラーは、errors から作る。本物と同じ形（コードとメッセージ）で届く
  notFound: os.user.find.handler(({ errors }) => {
    throw errors.NOT_FOUND();
  }),
  error: os.user.find.handler(() => {
    throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "社員を読み込めませんでした" });
  }),
} satisfies Record<string, typeof handler>;

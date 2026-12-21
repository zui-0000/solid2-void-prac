import { ORPCError } from "@orpc/server";
import { delay } from "msw";

import { os } from "~/mocks/utils/orpcImplementer";

import { users } from "../data";
import type { handler } from "./handler";
import { searchUsers } from "./searchUsers";

// この API のシナリオだけを書ける。別の API の実装を入れると型エラーになる
export const scenarios = {
  // 1 人も当たらない
  empty: os.user.search.handler(({ input }) => searchUsers([], input)),
  // 読み込み中の見た目や、条件を変えたときに前の結果が残ることを確かめる
  slow: os.user.search.handler(async ({ input }) => {
    await delay(2000);
    return searchUsers(users, input);
  }),
  // 長い名前や役職で、表が崩れないかを確かめる
  longText: os.user.search.handler(({ input }) =>
    searchUsers(
      users.map((user) => ({
        ...user,
        name: user.name.repeat(6),
        email: `${"very-long-".repeat(5)}${user.email}`,
        department: { ...user.department, name: user.department.name.repeat(5) },
        title: "とても長い名前の役職".repeat(3),
      })),
      input,
    ),
  ),
  error: os.user.search.handler(() => {
    throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "社員を検索できませんでした" });
  }),
} satisfies Record<string, typeof handler>;

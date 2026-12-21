import { RPCHandler } from "@orpc/server/fetch";
import { http } from "msw";

export type OrpcRouter = ConstructorParameters<typeof RPCHandler>[0];

// oRPC の通信の形を真似ず、oRPC の RPCHandler を MSW の中で動かす。
// router にない API は matched が false になり、次のハンドラに回る。シナリオは、上書きしたい API だけを持てばよい
export const orpcHandler = (target: OrpcRouter) => {
  const handler = new RPCHandler(target);
  return http.all("*/rpc/*", async ({ request }) => {
    const { matched, response } = await handler.handle(request, { prefix: "/rpc" });
    return matched ? response : undefined;
  });
};

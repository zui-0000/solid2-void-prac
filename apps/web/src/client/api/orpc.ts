import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { type ContractRouterClient, inferRPCMethodFromContractRouter } from "@orpc/contract";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { contract } from "@user-search/contract";

const link = new RPCLink({
  url: `${location.origin}/rpc`,
  // 契約で GET の印を付けた手続きは GET で呼ぶ
  method: inferRPCMethodFromContractRouter(contract),
});

export const client: ContractRouterClient<typeof contract> = createORPCClient(link);

// フレームワークに依存しない @orpc/tanstack-query で queryOptions を作り、@tanstack/solid-query の useQuery に渡す。
// @orpc/solid-query は peer が @tanstack/solid-query >=5.80.2 で、Solid 2 用の 6.0.0-rc（プレリリース）を満たさないので使わない
export const orpc = createTanstackQueryUtils(client);

import { RPCHandler } from "@orpc/server/fetch";
import { HttpMethod } from "@user-search/contract";

type Router = ConstructorParameters<typeof RPCHandler>[0];

// 契約で使うメソッド。受け口（middleware/01.rpc.ts）にはどのメソッドも届くので、ここで絞る
const ALLOWED_METHODS: readonly string[] = [HttpMethod.GET, HttpMethod.POST];

// /rpc に来たリクエストを oRPC に渡す関数を作る。router にない手続きなら undefined を返す。
// RPCHandler の StrictGetMethodPlugin は最初から入っていて、契約で GET の印を付けた手続きだけを GET で呼べる
export const createRpcFetch = (router: Router) => {
  const handler = new RPCHandler(router);

  return async (request: Request): Promise<Response | undefined> => {
    // oRPC は GET のほかのメソッドを区別しないので、そのまま渡すと HEAD などでも手続きが動く
    if (!ALLOWED_METHODS.includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: ALLOWED_METHODS.join(", ") } });
    }

    const { matched, response } = await handler.handle(request, { prefix: "/rpc" });
    if (!matched) return undefined;

    // 社員の情報を、ブラウザや CDN にためさせない
    if (request.method === HttpMethod.GET) {
      response.headers.set("Cache-Control", "private, no-store");
    }
    return response;
  };
};

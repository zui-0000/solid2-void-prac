import { orpcHandler } from "~/mocks/utils/orpcHandler";
import { os } from "~/mocks/utils/orpcImplementer";

import { handler as departmentList } from "./department/list/handler";
import { handler as userFind } from "./user/find/handler";
import { handler as userSearch } from "./user/search/handler";

// 各 API の正常系を集める。契約（os.router）どおりに集めるので、API を作り忘れると型エラーになる
export const router = os.router({
  user: { search: userSearch, find: userFind },
  department: { list: departmentList },
});

// 正常系の MSW のハンドラ。シナリオは、これより前に置いて上書きする
export const handlers = [orpcHandler(router)];

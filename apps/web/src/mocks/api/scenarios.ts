import type { HttpHandler } from "msw";

import { orpcHandler, type OrpcRouter } from "~/mocks/utils/orpcHandler";

import { scenarios as departmentList } from "./department/list/scenarios";
import { scenarios as userFind } from "./user/find/scenarios";
import { scenarios as userSearch } from "./user/search/scenarios";

// 名前に API を付けるので、別の API で同じ状態の名前（error など）を使っても重ならない
const named = <Api extends string, State extends string, Implementation>(
  api: Api,
  scenarios: Record<State, Implementation>,
  toRouter: (implementation: Implementation) => OrpcRouter,
) =>
  // oxlint-disable-next-line typescript/consistent-type-assertions -- Object.fromEntries はキーを string にするので、「<API>.<状態>」の名前を型で付け直す
  Object.fromEntries(
    Object.entries<Implementation>(scenarios).map(([state, implementation]) => [
      `${api}.${state}`,
      orpcHandler(toRouter(implementation)),
    ]),
  ) as { [Name in State as `${Api}.${Name}`]: HttpHandler };

// 各 API のシナリオを「<API>.<状態>」の名前で集める。画面では ?scenario=<名前> で使う
export const scenarios = {
  ...named("user.search", userSearch, (search) => ({ user: { search } })),
  ...named("user.find", userFind, (find) => ({ user: { find } })),
  ...named("department.list", departmentList, (list) => ({ department: { list } })),
};

export type ScenarioName = keyof typeof scenarios;

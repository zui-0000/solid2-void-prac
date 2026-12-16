import type { InferContractRouterInputs, InferContractRouterOutputs } from "@orpc/contract";

import { departmentContract } from "./contexts/department/contract";
import { userContract } from "./contexts/user/contract";

export { HttpMethod } from "./shared/constants/HttpMethod";
export { SEARCH_USERS_PAGE_SIZE_MAX } from "./contexts/user/SearchUsersRequest";
export type { Department, DepartmentId } from "./contexts/department/model/Department";
export { UserStatusSchema } from "./contexts/user/model/User";
export type { User, UserId, UserStatus } from "./contexts/user/model/User";

// FE と BE の間の API の契約。BE は implement(contract) で実装し、FE はクライアントの型とメソッドに使う
export const contract = {
  user: userContract,
  department: departmentContract,
};

export type ContractInputs = InferContractRouterInputs<typeof contract>;
export type ContractOutputs = InferContractRouterOutputs<typeof contract>;

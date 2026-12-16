import { oc } from "@orpc/contract";
import * as v from "valibot";

import { HttpMethod } from "#/shared/constants/HttpMethod.ts";

import { UserIdSchema, UserSchema } from "./model/User";
import { SearchUsersRequestSchema } from "./SearchUsersRequest";
import { SearchUsersResponseSchema } from "./SearchUsersResponse";

export const searchUsers = oc
  .route({ method: HttpMethod.GET })
  .input(SearchUsersRequestSchema)
  .output(SearchUsersResponseSchema);

export const findUser = oc
  .route({ method: HttpMethod.GET })
  .input(v.object({ id: UserIdSchema }))
  .output(UserSchema)
  .errors({ NOT_FOUND: { status: 404, message: "ユーザーが見つかりません" } });

export const userContract = {
  search: searchUsers,
  find: findUser,
};

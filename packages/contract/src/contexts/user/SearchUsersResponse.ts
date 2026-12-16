import * as v from "valibot";

import { UserSchema } from "./model/User";

export const SearchUsersResponseSchema = v.object({
  items: v.array(UserSchema),
  total: v.pipe(v.number(), v.integer(), v.minValue(0)),
  page: v.pipe(v.number(), v.integer(), v.minValue(1)),
  pageSize: v.pipe(v.number(), v.integer(), v.minValue(1)),
});
export type SearchUsersResponse = v.InferOutput<typeof SearchUsersResponseSchema>;

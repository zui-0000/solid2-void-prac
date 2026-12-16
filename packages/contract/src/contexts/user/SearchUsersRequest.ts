import * as v from "valibot";

import { DepartmentIdSchema } from "#/contexts/department/model/Department.ts";

import { UserStatusSchema } from "./model/User";

export const SEARCH_USERS_PAGE_SIZE_MAX = 50;

export const SearchUsersRequestSchema = v.object({
  // 名前・ふりがな・メール・社員番号の部分一致。空なら絞らない
  keyword: v.optional(v.pipe(v.string(), v.trim(), v.maxLength(100)), ""),
  departmentId: v.optional(DepartmentIdSchema),
  status: v.optional(UserStatusSchema),
  page: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1)), 1),
  pageSize: v.optional(
    v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(SEARCH_USERS_PAGE_SIZE_MAX)),
    20,
  ),
});
export type SearchUsersRequest = v.InferInput<typeof SearchUsersRequestSchema>;

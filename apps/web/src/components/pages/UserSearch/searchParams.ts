import { type ContractInputs, UserStatusSchema } from "@solid2-void/contract";
import * as v from "valibot";

export const USER_SEARCH_PAGE_SIZE = 10;

// 一覧の URL に載せる検索条件（/?keyword=...&departmentId=...&status=...&page=...）。
// router は、スキーマがエラーを 1 つでも出すとスキーマごと飛ばし、URL の生の文字列を渡してくる。
// URL は誰でも書き換えられるので、項目ごとに fallback で包み、読めない値は既定値に読み替える
export const userSearchParamsSchema = v.object({
  keyword: v.fallback(v.optional(v.pipe(v.string(), v.maxLength(100)), ""), ""),
  departmentId: v.fallback(v.optional(v.string()), undefined),
  status: v.fallback(v.optional(UserStatusSchema), undefined),
  // URL から来るときは文字列、setSearchParams で書くときは数値
  page: v.fallback(
    v.optional(
      v.pipe(v.union([v.string(), v.number()]), v.transform(Number), v.integer(), v.minValue(1)),
      1,
    ),
    1,
  ),
});
export type UserSearchParams = v.InferOutput<typeof userSearchParamsSchema>;

// 検索条件から API の入力を作る。画面の useQuery とルートの preload で同じものを使い、
// キャッシュのキーをそろえる（ずれると preload で温めたキャッシュが使われない）
export const toSearchUsersInput = (params: UserSearchParams): ContractInputs["user"]["search"] => ({
  keyword: params.keyword,
  departmentId: params.departmentId,
  status: params.status,
  page: params.page,
  pageSize: USER_SEARCH_PAGE_SIZE,
});

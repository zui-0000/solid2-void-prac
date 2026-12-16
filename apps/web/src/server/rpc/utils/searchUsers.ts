import type { ContractInputs, ContractOutputs, User } from "@user-search/contract";

type SearchUsersInput = Required<ContractInputs["user"]["search"]>;

// 検索の対象にする欄。大文字・小文字は区別しない
const toHaystack = (user: User) =>
  [user.name, user.nameKana, user.email, user.employeeNumber].join("\n").toLowerCase();

// 社員の一覧を、キーワード・部署・在籍の状態で絞り、ページに切り出す。
// 入力の既定値（page など）は契約の検査で埋まってから届く
export const searchUsers = (
  source: readonly User[],
  input: Pick<SearchUsersInput, "keyword" | "page" | "pageSize"> &
    Partial<Pick<SearchUsersInput, "departmentId" | "status">>,
): ContractOutputs["user"]["search"] => {
  const keyword = input.keyword.toLowerCase();
  const matched = source.filter(
    (user) =>
      (keyword === "" || toHaystack(user).includes(keyword)) &&
      (input.departmentId === undefined || user.department.id === input.departmentId) &&
      (input.status === undefined || user.status === input.status),
  );

  const start = (input.page - 1) * input.pageSize;
  return {
    items: matched.slice(start, start + input.pageSize),
    total: matched.length,
    page: input.page,
    pageSize: input.pageSize,
  };
};

import type { User } from "@solid2-void/contract";

type SearchCondition = {
  keyword: string;
  departmentId?: string | undefined;
  status?: User["status"] | undefined;
  page: number;
  pageSize: number;
};

// 正常系とシナリオが同じ絞り込みを使う
export const searchUsers = (source: readonly User[], condition: SearchCondition) => {
  const { departmentId, status, page, pageSize } = condition;
  const keyword = condition.keyword.toLowerCase();
  const matched = source.filter(
    (user) =>
      [user.name, user.nameKana, user.email, user.employeeNumber].some((value) =>
        value.toLowerCase().includes(keyword),
      ) &&
      (departmentId === undefined || user.department.id === departmentId) &&
      (status === undefined || user.status === status),
  );
  const start = (page - 1) * pageSize;
  return { items: matched.slice(start, start + pageSize), total: matched.length, page, pageSize };
};

import { orpc } from "#/client/api/orpc.ts";

// 部署はほとんど変わらないので、社員より長く新しいものと見なし、画面を行き来しても取り直さない
export const departmentListOptions = () =>
  orpc.department.list.queryOptions({ staleTime: 10 * 60_000 });

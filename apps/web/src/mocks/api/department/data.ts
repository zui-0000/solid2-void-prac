import type { Department } from "@solid2-void/contract";

// 部署の一覧と、社員の所属の両方で使う
export const departments = [
  { id: "dep-sales", name: "営業部" },
  { id: "dep-engineering", name: "開発部" },
  { id: "dep-hr", name: "人事部" },
] as const satisfies readonly Department[];

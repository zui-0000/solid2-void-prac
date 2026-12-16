import type { Department } from "@user-search/contract";

// 練習用の固定の部署。D1 に移すまでは、ここを正とする
export const departments = [
  { id: "dep-sales", name: "営業部" },
  { id: "dep-marketing", name: "マーケティング部" },
  { id: "dep-engineering", name: "開発部" },
  { id: "dep-design", name: "デザイン部" },
  { id: "dep-hr", name: "人事部" },
  { id: "dep-finance", name: "経理部" },
  { id: "dep-legal", name: "法務部" },
  { id: "dep-cs", name: "カスタマーサポート部" },
] as const satisfies readonly Department[];

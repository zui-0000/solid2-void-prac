import { implement } from "@orpc/server";
import { contract } from "@user-search/contract";

// 手続きの実装の土台
export const os = implement(contract);

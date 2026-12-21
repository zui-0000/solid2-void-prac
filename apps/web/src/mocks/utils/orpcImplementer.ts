import { implement } from "@orpc/server";
import { contract } from "@solid2-void/contract";

// モックの実装の土台。本物と同じく契約から作るので、返す値が契約とずれると型エラーになる
export const os = implement(contract);

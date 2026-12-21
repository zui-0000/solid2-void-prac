import "~/styles/index.css";
import { render } from "@solidjs/web";

import { App } from "./App";

const root = document.getElementById("root");
if (!root) throw new Error("#root is not found.");

if (import.meta.env.DEV) {
  // 動的 import なので、本番のバンドルには入らない
  const { startMocking } = await import("~/mocks/browser");
  await startMocking();
}

render(() => <App />, root);

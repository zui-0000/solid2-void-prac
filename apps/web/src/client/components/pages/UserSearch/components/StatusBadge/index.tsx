import type { UserStatus } from "@solid2-void/contract";

import { statusLabel } from "#/client/components/pages/UserSearch/utils/statusLabel.ts";
import { cva } from "#styled-system/css";

const badgeRecipe = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    px: "2",
    py: "0.5",
    fontSize: "xs",
    fontWeight: "medium",
    borderRadius: "badge",
    whiteSpace: "nowrap",
  },
  variants: {
    status: {
      active: { bg: "status.active.bg", color: "status.active.fg" },
      onLeave: { bg: "status.onLeave.bg", color: "status.onLeave.fg" },
      retired: { bg: "status.retired.bg", color: "status.retired.fg" },
    },
  },
});

export const StatusBadge = (props: { status: UserStatus }) => (
  <span class={badgeRecipe({ status: props.status })}>{statusLabel[props.status]}</span>
);

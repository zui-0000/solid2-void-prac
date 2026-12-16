import type { UserStatus } from "@user-search/contract";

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
    borderRadius: "full",
    whiteSpace: "nowrap",
  },
  variants: {
    status: {
      active: { bg: "green.100", color: "green.800" },
      onLeave: { bg: "amber.100", color: "amber.800" },
      retired: { bg: "gray.200", color: "gray.700" },
    },
  },
});

export const StatusBadge = (props: { status: UserStatus }) => (
  <span class={badgeRecipe({ status: props.status })}>{statusLabel[props.status]}</span>
);

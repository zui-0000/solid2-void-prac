import type { UserStatus } from "@solid2-void/contract";

export const statusLabel = {
  active: "在籍",
  onLeave: "休職中",
  retired: "退職",
} as const satisfies Record<UserStatus, string>;

export const statusOptions = Object.entries(statusLabel).map(([value, label]) => ({
  value,
  label,
}));

export const isUserStatus = (value: string): value is UserStatus =>
  Object.hasOwn(statusLabel, value);

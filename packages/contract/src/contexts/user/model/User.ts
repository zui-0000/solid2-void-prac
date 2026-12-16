import * as v from "valibot";

import { DepartmentSchema } from "#/contexts/department/model/Department.ts";

export const UserIdSchema = v.pipe(v.string(), v.minLength(1));
export type UserId = v.InferOutput<typeof UserIdSchema>;

// 在籍の状態。休職中・退職済みの人も検索に出す
export const UserStatusSchema = v.picklist(["active", "onLeave", "retired"]);
export type UserStatus = v.InferOutput<typeof UserStatusSchema>;

export const UserSchema = v.object({
  id: UserIdSchema,
  employeeNumber: v.pipe(v.string(), v.minLength(1)),
  name: v.pipe(v.string(), v.minLength(1)),
  nameKana: v.pipe(v.string(), v.minLength(1)),
  email: v.pipe(v.string(), v.email()),
  department: DepartmentSchema,
  title: v.string(),
  status: UserStatusSchema,
  // ISO 8601 の日付（YYYY-MM-DD）
  joinedOn: v.pipe(v.string(), v.isoDate()),
});
export type User = v.InferOutput<typeof UserSchema>;

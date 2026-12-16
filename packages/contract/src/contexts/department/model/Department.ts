import * as v from "valibot";

export const DepartmentIdSchema = v.pipe(v.string(), v.minLength(1));
export type DepartmentId = v.InferOutput<typeof DepartmentIdSchema>;

export const DepartmentSchema = v.object({
  id: DepartmentIdSchema,
  name: v.pipe(v.string(), v.minLength(1)),
});
export type Department = v.InferOutput<typeof DepartmentSchema>;

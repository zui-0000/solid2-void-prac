import { oc } from "@orpc/contract";
import * as v from "valibot";

import { HttpMethod } from "#/shared/constants/HttpMethod.ts";

import { DepartmentSchema } from "./model/Department";

export const listDepartments = oc
  .route({ method: HttpMethod.GET })
  .output(v.array(DepartmentSchema));

export const departmentContract = {
  list: listDepartments,
};

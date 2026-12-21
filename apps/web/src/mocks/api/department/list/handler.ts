import { os } from "~/mocks/utils/orpcImplementer";

import { departments } from "../data";

export const handler = os.department.list.handler(() => [...departments]);

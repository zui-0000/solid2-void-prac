import { os } from "~/mocks/utils/orpcImplementer";

import { users } from "../data";
import { searchUsers } from "./searchUsers";

export const handler = os.user.search.handler(({ input }) => searchUsers(users, input));

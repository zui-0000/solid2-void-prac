import { departments } from "#/server/data/departments.ts";
import { users } from "#/server/data/users.ts";
import { searchUsers } from "#/server/rpc/utils/searchUsers.ts";

import { os } from "./os";

export const router = os.router({
  user: {
    search: os.user.search.handler(({ input }) => searchUsers(users, input)),
    find: os.user.find.handler(({ input, errors }) => {
      const user = users.find((candidate) => candidate.id === input.id);
      if (!user) throw errors.NOT_FOUND();
      return user;
    }),
  },
  department: {
    list: os.department.list.handler(() => [...departments]),
  },
});

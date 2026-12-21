import { os } from "~/mocks/utils/orpcImplementer";

import { users } from "../data";

export const handler = os.user.find.handler(({ input, errors }) => {
  const user = users.find((candidate) => candidate.id === input.id);
  if (!user) throw errors.NOT_FOUND();
  return user;
});

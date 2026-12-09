import { currentUser, handle, json } from "@/lib/server/auth";

export const GET = handle(async () => {
  const user = await currentUser();
  return json({ user: user ? { email: user.email } : null });
});

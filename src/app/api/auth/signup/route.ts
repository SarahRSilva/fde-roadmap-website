import { createUser, handle, json, normEmail, rateLimited, readJson, sameOrigin, startSession, validEmail, validPassword } from "@/lib/server/auth";

export const POST = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  if (await rateLimited("signup", 10, 60 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  const email = normEmail(body?.email);
  if (!validEmail(email)) return json({ error: "invalid_email" }, 400);
  if (!validPassword(body?.password)) return json({ error: "weak_password" }, 400);
  const user = await createUser(email, body.password as string);
  if (!user) return json({ error: "email_taken" }, 409);
  await startSession(user.id);
  return json({ user: { email: user.email } }, 201);
});

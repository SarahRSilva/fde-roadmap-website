import { findUser, handle, json, normEmail, rateLimited, readJson, sameOrigin, startSession } from "@/lib/server/auth";
import { fakeVerify, verifyPassword } from "@/lib/server/crypto";

export const POST = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  if (await rateLimited("login", 10, 10 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const body = await readJson(req);
  const email = normEmail(body?.email);
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  const user = email ? await findUser(email) : undefined;
  let ok = false;
  if (user) ok = await verifyPassword(password, user.password_hash);
  else await fakeVerify(password);
  // Mesma resposta para e-mail inexistente e senha errada.
  if (!user || !ok) return json({ error: "invalid_credentials" }, 401);
  await startSession(user.id);
  return json({ user: { email } });
});

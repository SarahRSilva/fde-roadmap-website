import { cookies } from "next/headers";
import { COOKIE, currentUser, findUser, handle, json, rateLimited, readJson, sameOrigin } from "@/lib/server/auth";
import { verifyPassword } from "@/lib/server/crypto";
import { db } from "@/lib/server/db";

// Exclui a conta e tudo o que pertence a ela (sessões e progresso saem em cascata).
export const DELETE = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  if (await rateLimited("delete", 10, 10 * 60 * 1000)) return json({ error: "rate_limited" }, 429);
  const user = await currentUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const body = await readJson(req);
  const row = await findUser(user.email);
  const ok = row && typeof body?.password === "string" && (await verifyPassword(body.password, row.password_hash));
  if (!ok) return json({ error: "invalid_credentials" }, 401);
  await (await db())(`delete from users where id = $1`, [user.id]);
  (await cookies()).delete(COOKIE);
  return json({ ok: true });
});

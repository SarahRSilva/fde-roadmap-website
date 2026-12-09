import { currentUser, handle, json, readJson, sameOrigin } from "@/lib/server/auth";
import { seal, unseal } from "@/lib/server/crypto";
import { db } from "@/lib/server/db";

const MAX = 600_000; // ~600 KB de progresso, anotações e vagas por conta

export const GET = handle(async () => {
  const user = await currentUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const r = await (await db())(`select data, updated_at from user_state where user_id = $1`, [user.id]);
  const row = r.rows[0] as { data: string; updated_at: string } | undefined;
  if (!row) return json({ state: null });
  return json({ state: JSON.parse(unseal(row.data, user.id)), updatedAt: row.updated_at });
});

export const PUT = handle(async (req: Request) => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  const user = await currentUser();
  if (!user) return json({ error: "unauthorized" }, 401);
  const body = await readJson(req);
  const state = body?.state;
  if (!state || typeof state !== "object" || Array.isArray(state)) return json({ error: "bad_request" }, 400);
  const plain = JSON.stringify(state);
  if (plain.length > MAX) return json({ error: "too_large" }, 413);
  // O conteúdo é cifrado antes de ir para o banco.
  await (await db())(
    `insert into user_state (user_id, data, updated_at) values ($1,$2,now())
     on conflict (user_id) do update set data = excluded.data, updated_at = now()`,
    [user.id, seal(plain, user.id)],
  );
  return json({ ok: true });
});

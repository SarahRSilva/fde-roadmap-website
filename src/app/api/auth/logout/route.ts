import { endSession, handle, json, sameOrigin } from "@/lib/server/auth";

export const POST = handle(async () => {
  if (!(await sameOrigin())) return json({ error: "forbidden" }, 403);
  await endSession();
  return json({ ok: true });
});

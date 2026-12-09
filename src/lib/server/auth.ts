import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { ConfigError, emailIndex, hashPassword, newToken, seal, sha256, unseal } from "./crypto";

export const COOKIE = "fde_session";
const DAYS = 30;
export type User = { id: string; email: string };

export const normEmail = (e: unknown) => (typeof e === "string" ? e.trim().toLowerCase() : "");
export const validEmail = (e: string) => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const validPassword = (p: unknown): p is string => typeof p === "string" && p.length >= 10 && p.length <= 200;

export async function createUser(email: string, password: string): Promise<User | null> {
  const q = await db();
  const id = randomUUID();
  const r = await q(
    `insert into users (id, email_index, email_enc, password_hash) values ($1,$2,$3,$4)
     on conflict (email_index) do nothing returning id`,
    [id, emailIndex(email), seal(email, id), await hashPassword(password)],
  );
  return r.rows.length ? { id, email } : null;
}
export async function findUser(email: string) {
  const q = await db();
  const r = await q(`select id, password_hash from users where email_index = $1`, [emailIndex(email)]);
  return r.rows[0] as { id: string; password_hash: string } | undefined;
}
export async function startSession(userId: string) {
  const q = await db();
  const token = newToken();
  const expires = new Date(Date.now() + DAYS * 86400000);
  await q(`delete from sessions where expires_at < now()`);
  await q(`insert into sessions (token_hash, user_id, expires_at) values ($1,$2,$3)`, [sha256(token), userId, expires.toISOString()]);
  // O navegador guarda o token; o banco guarda só o hash dele.
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await db())(`delete from sessions where token_hash = $1`, [sha256(token)]);
  jar.delete(COOKIE);
}
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const q = await db();
  const r = await q(
    `select u.id, u.email_enc from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [sha256(token)],
  );
  const row = r.rows[0] as { id: string; email_enc: string } | undefined;
  return row ? { id: row.id, email: unseal(row.email_enc, row.id) } : null;
}

/** Recusa pedidos de escrita vindos de outro site (CSRF), além do cookie SameSite=Lax. */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return h.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === (h.get("x-forwarded-host") ?? h.get("host"));
  } catch {
    return false;
  }
}

// Limite de tentativas em memória (por instância). Para tráfego real, troque por um limitador compartilhado.
const hits = new Map<string, number[]>();
export async function rateLimited(bucket: string, max: number, windowMs: number): Promise<boolean> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

/** Envolve um handler: erros de configuração viram 503 legível; o resto vira 500 sem vazar detalhes. */
export function handle<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A) => {
    try {
      return await fn(...a);
    } catch (e) {
      if (e instanceof ConfigError) {
        console.error("[config]", e.message);
        return json({ error: "config", message: e.message }, 503);
      }
      console.error(e);
      return json({ error: "server" }, 500);
    }
  };
}
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const v = await req.json();
    return v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

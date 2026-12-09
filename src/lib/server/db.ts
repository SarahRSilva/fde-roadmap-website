import fs from "node:fs";
import path from "node:path";
import { ConfigError } from "./crypto";

type Rows = { rows: Record<string, unknown>[] };
export type Query = (sql: string, params?: unknown[]) => Promise<Rows>;

const SCHEMA = [
  `create table if not exists users (
     id text primary key,
     email_index text not null unique,
     email_enc text not null,
     password_hash text not null,
     created_at timestamptz not null default now()
   )`,
  `create table if not exists sessions (
     token_hash text primary key,
     user_id text not null references users(id) on delete cascade,
     expires_at timestamptz not null
   )`,
  `create index if not exists sessions_user on sessions(user_id)`,
  `create table if not exists user_state (
     user_id text primary key references users(id) on delete cascade,
     data text not null,
     updated_at timestamptz not null default now()
   )`,
];

async function init(): Promise<Query> {
  let q: Query;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) {
    // Produção: qualquer Postgres (Neon, Supabase, RDS, Docker).
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 3 });
    q = (sql, params) => pool.query(sql, params as unknown[]) as unknown as Promise<Rows>;
  } else {
    if (process.env.VERCEL) throw new ConfigError("DATABASE_URL is not set. Add a Postgres database to this deployment.");
    // Desenvolvimento sem configuração: Postgres embutido (PGlite), gravado em .data/.
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = path.join(process.cwd(), ".data");
    fs.mkdirSync(dir, { recursive: true });
    const db = new PGlite(path.join(dir, "pglite"));
    q = (sql, params) => db.query(sql, params as unknown[]) as unknown as Promise<Rows>;
  }
  for (const s of SCHEMA) await q(s);
  return q;
}

const g = globalThis as unknown as { __fdeDb?: Promise<Query> };
export async function db(): Promise<Query> {
  if (!g.__fdeDb) {
    g.__fdeDb = init().catch((e) => {
      g.__fdeDb = undefined;
      throw e;
    });
  }
  return g.__fdeDb;
}

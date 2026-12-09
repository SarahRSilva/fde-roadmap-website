import {
  createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, scrypt, timingSafeEqual,
} from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export class ConfigError extends Error {}

// Chave mestra de 32 bytes. Em produção vem de DATA_ENCRYPTION_KEY (base64).
// Em desenvolvimento, se não existir, é criada em .data/dev-master-key (fora do Git).
let master: Buffer | null = null;
function masterKey(): Buffer {
  if (master) return master;
  const env = process.env.DATA_ENCRYPTION_KEY;
  if (env) {
    const b = Buffer.from(env, "base64");
    if (b.length !== 32) throw new ConfigError("DATA_ENCRYPTION_KEY must be 32 bytes encoded in base64");
    return (master = b);
  }
  if (process.env.NODE_ENV === "production") {
    throw new ConfigError("DATA_ENCRYPTION_KEY is not set. Run `npm run setup` or set it in your host's environment variables.");
  }
  const file = path.join(process.cwd(), ".data", "dev-master-key");
  try {
    return (master = Buffer.from(fs.readFileSync(file, "utf8").trim(), "base64"));
  } catch {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const k = randomBytes(32);
    fs.writeFileSync(file, k.toString("base64"), { mode: 0o600 });
    return (master = k);
  }
}
// Uma subchave por finalidade, derivada com HKDF: vazar uma não revela a outra.
const subkey = (info: string) => Buffer.from(hkdfSync("sha256", masterKey(), Buffer.alloc(0), info, 32));

/** AES-256-GCM. `aad` amarra o texto cifrado ao dono (id do usuário): não dá para trocar blobs entre contas. */
export function seal(plain: string, aad: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", subkey("fde/data/v1"), iv);
  c.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), ct.toString("base64")].join(".");
}
export function unseal(blob: string, aad: string): string {
  const [v, iv, tag, ct] = blob.split(".");
  if (v !== "v1" || !iv || !tag || ct === undefined) throw new Error("bad blob");
  const d = createDecipheriv("aes-256-gcm", subkey("fde/data/v1"), Buffer.from(iv, "base64"));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([d.update(Buffer.from(ct, "base64")), d.final()]).toString("utf8");
}
/** Índice cego do e-mail: permite buscar a conta sem guardar o e-mail em claro. */
export function emailIndex(email: string): string {
  return createHmac("sha256", subkey("fde/email-index/v1")).update(email).digest("hex");
}
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

// Senhas: scrypt com sal por usuário (N=2^16, r=8, p=2). Nunca são cifradas nem guardadas em claro.
const N = 1 << 16, R = 8, P = 2, KEYLEN = 32;
function derive(password: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, KEYLEN, { N: n, r, p, maxmem: 256 * 1024 * 1024 }, (e, k) => (e ? reject(e) : resolve(k))),
  );
}
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64"), key.toString("base64")].join("$");
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, n, r, p, salt, key] = stored.split("$");
  if (alg !== "scrypt" || !salt || !key) return false;
  const want = Buffer.from(key, "base64");
  const got = await derive(password, Buffer.from(salt, "base64"), Number(n), Number(r), Number(p));
  return want.length === got.length && timingSafeEqual(want, got);
}
/** Gasta o mesmo tempo de uma verificação real, para o login não revelar se o e-mail existe. */
export async function fakeVerify(password: string) {
  await derive(password, Buffer.alloc(16), N, R, P);
}

// Cria .env.local com uma chave de criptografia nova, se ainda não existir.
import { randomBytes } from "node:crypto";
import fs from "node:fs";

const file = ".env.local";
const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
if (/^DATA_ENCRYPTION_KEY=.+/m.test(cur)) {
  console.log("DATA_ENCRYPTION_KEY já existe em .env.local. Nada a fazer.");
} else {
  const line = `DATA_ENCRYPTION_KEY=${randomBytes(32).toString("base64")}\n`;
  fs.writeFileSync(file, cur + (cur && !cur.endsWith("\n") ? "\n" : "") + line, { mode: 0o600 });
  console.log("Chave criada em .env.local. Guarde uma cópia: sem ela, os dados cifrados não podem ser lidos.");
}

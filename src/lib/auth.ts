"use client";
import { useSyncExternalStore } from "react";
import { clearLocal, editCount, getState, setLocal, setPushHook } from "./store";

export type Auth = { status: "loading" | "anon" | "user"; email?: string; sync: "idle" | "saving" | "error" };
const LOADING: Auth = { status: "loading", sync: "idle" };
let state: Auth = LOADING;
const subs = new Set<() => void>();
function set(patch: Partial<Auth>) {
  state = { ...state, ...patch };
  subs.forEach((f) => f());
}
export function useAuth() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => {
        subs.delete(cb);
      };
    },
    () => state,
    () => LOADING,
  );
}

const post = (url: string, body: unknown, method = "POST") =>
  fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

let timer: ReturnType<typeof setTimeout> | undefined;
let pending = false;
function schedule() {
  pending = true;
  clearTimeout(timer);
  timer = setTimeout(() => void pushNow(), 800);
}
async function pushNow(keepalive = false) {
  clearTimeout(timer);
  pending = false;
  set({ sync: "saving" });
  try {
    const r = await fetch("/api/state", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ state: getState() }),
      keepalive,
    });
    if (r.status === 401) {
      setPushHook(null);
      set({ status: "anon", email: undefined, sync: "idle" });
    } else set({ sync: r.ok ? "idle" : "error" });
  } catch {
    set({ sync: "error" });
  }
}
/** Depois de entrar: o que está na conta vale; se a conta está vazia, sobe o progresso deste navegador. */
async function adopt(email: string) {
  set({ status: "user", email });
  const before = editCount();
  setPushHook(schedule); // edições feitas enquanto a conta carrega já entram na fila de envio
  try {
    const r = await fetch("/api/state", { cache: "no-store" });
    if (r.ok) {
      const d = await r.json();
      if (!d.state) await pushNow();
      else if (editCount() === before) setLocal(d.state);
      // se a pessoa editou nesse intervalo, o estado local (com a edição) é enviado pelo push agendado
    }
  } catch {
    set({ sync: "error" });
  }
}

let booted = false;
export async function boot() {
  if (booted) return;
  booted = true;
  window.addEventListener("pagehide", () => {
    if (pending) void pushNow(true);
  });
  try {
    const r = await fetch("/api/auth/me", { cache: "no-store" });
    const d = await r.json();
    if (d.user) await adopt(d.user.email);
    else set({ status: "anon" });
  } catch {
    set({ status: "anon" });
  }
}
/** Each returns null on success or an error code. */
export async function login(email: string, password: string): Promise<string | null> {
  try {
    const r = await post("/api/auth/login", { email, password });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return d.error ?? "server";
    await adopt(d.user.email);
    return null;
  } catch {
    return "network";
  }
}
export async function signup(email: string, password: string): Promise<string | null> {
  try {
    const r = await post("/api/auth/signup", { email, password });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return d.error ?? "server";
    set({ status: "user", email: d.user.email });
    await pushNow(); // leva para a conta o progresso que já estava neste navegador
    setPushHook(schedule);
    return null;
  } catch {
    return "network";
  }
}
export async function logout() {
  if (pending) await pushNow();
  await post("/api/auth/logout", {}).catch(() => null);
  setPushHook(null);
  clearLocal(); // não deixa os dados da conta num computador compartilhado
  set({ status: "anon", email: undefined, sync: "idle" });
}
export async function deleteAccount(password: string): Promise<string | null> {
  try {
    const r = await post("/api/auth/account", { password }, "DELETE");
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return d.error ?? "server";
    setPushHook(null);
    clearLocal();
    set({ status: "anon", email: undefined, sync: "idle" });
    return null;
  } catch {
    return "network";
  }
}

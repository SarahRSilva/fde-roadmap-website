"use client";
import { useSyncExternalStore } from "react";

export type LogEntry = { id: string; date: string; code: string; hours: number };
export const JOB_STATUSES = ["interest", "applied", "interview", "offer", "closed"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
export type Job = {
  id: string;
  company: string;
  role: string;
  url: string;
  status: JobStatus;
  tags: string[];
  notes: string;
  created: string;
};
export type State = {
  done: Record<string, boolean>;
  res: Record<string, boolean>;
  notes: Record<string, string>;
  log: LogEntry[];
  jobs: Job[];
  cards: Record<string, "know" | "review">;
  hpw: number;
};

const KEY = "fde-roadmap-v1";
const EMPTY: State = { done: {}, res: {}, notes: {}, log: [], jobs: [], cards: {}, hpw: 8 };
let cache: State = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) cache = { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable: keep in memory */
  }
}
function subscribe(cb: () => void) {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}
function getSnapshot() {
  load();
  return cache;
}
function getServerSnapshot() {
  return EMPTY;
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}
// Quando há conta logada, lib/auth.ts registra aqui a função que envia o estado ao servidor.
let pushHook: (() => void) | null = null;
export function setPushHook(fn: (() => void) | null) {
  pushHook = fn;
}
let edits = 0;
/** Conta as edições locais; lib/auth.ts usa para não sobrescrever algo digitado enquanto a conta carrega. */
export const editCount = () => edits;
export function update(fn: (s: State) => State) {
  load();
  edits++;
  cache = fn(cache);
  persist();
  pushHook?.();
}
export function getState() {
  load();
  return cache;
}
/** Substitui o estado local pelo que veio do servidor, sem reenviar. */
export function setLocal(next: Partial<State>) {
  load();
  cache = { ...EMPTY, ...next };
  persist();
}
export function clearLocal() {
  loaded = true;
  cache = EMPTY;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  subs.forEach((f) => f());
}
export function replaceAll(next: Partial<State>) {
  update(() => ({ ...EMPTY, ...next }));
}
export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

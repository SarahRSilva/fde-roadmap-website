"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { boot, logout, useAuth } from "@/lib/auth";

export default function Nav({ locale }: { locale: Locale }) {
  const path = usePathname() || `/${locale}`;
  const auth = useAuth();
  useEffect(() => {
    void boot();
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
  }, [locale]);
  const other: Locale = locale === "pt" ? "en" : "pt";
  const rest = path.replace(/^\/(pt|en)/, "");
  const items = [
    { href: "", label: tr(locale, "Formação FDE", "FDE program") },
    { href: "/tracks", label: tr(locale, "Graduações", "Programs") },
    { href: "/dashboard", label: tr(locale, "Painel", "Dashboard") },
    { href: "/interviews", label: tr(locale, "Entrevistas", "Interviews") },
    { href: "/jobs", label: tr(locale, "Vagas", "Jobs") },
    { href: "/portfolio", label: tr(locale, "Portfólio", "Portfolio") },
  ];
  return (
    <nav className="nav" aria-label={tr(locale, "Principal", "Main")}>
      <div className="nav-in">
        <Link className="brand" href={`/${locale}`}>
          FDE Roadmap
        </Link>
        {items.map((i) => {
          const active = i.href === "" ? rest === "" || rest.startsWith("/course") : i.href === "/tracks" ? rest.startsWith("/tracks") || rest.startsWith("/programs") : rest.startsWith(i.href);
          return (
            <Link key={i.href} className="item" href={`/${locale}${i.href}`} aria-current={active ? "page" : undefined}>
              {i.label}
            </Link>
          );
        })}
        {auth.status === "user" ? (
          <>
            <span className="muted" style={{ fontSize: ".8rem" }} title={auth.email}>
              {auth.sync === "saving" ? tr(locale, "Salvando…", "Saving…") : auth.sync === "error" ? tr(locale, "Erro ao salvar", "Save failed") : (auth.email ?? "").split("@")[0]}
            </span>
            <button className="btn ghost small" onClick={() => void logout()}>{tr(locale, "Sair", "Log out")}</button>
          </>
        ) : auth.status === "anon" ? (
          <Link className="item" href={`/${locale}/login`} aria-current={rest.startsWith("/login") || rest.startsWith("/signup") ? "page" : undefined}>
            {tr(locale, "Entrar", "Log in")}
          </Link>
        ) : null}
        <Link className="langsw" href={`/${other}${rest}`} aria-label={tr(locale, "Switch to English", "Mudar para português")}>
          {other.toUpperCase()}
        </Link>
      </div>
    </nav>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, tr } from "@/lib/i18n";
import { courses, periods } from "@/lib/curriculum";
import { items, profile } from "@/content/profile";

export const metadata: Metadata = { title: "Portfolio" };

// Página pública e estática: lê só de src/content/profile.ts, nunca do navegador.
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const shipped = items.filter((i) => i.url);
  const links = [
    profile.github && { href: profile.github, label: "GitHub" },
    profile.linkedin && { href: profile.linkedin, label: "LinkedIn" },
    profile.email && { href: `mailto:${profile.email}`, label: profile.email },
  ].filter(Boolean) as { href: string; label: string }[];
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Portfólio", "Portfolio")}</div>
        <h1>{profile.name}</h1>
        <p>{profile.headline[locale]}</p>
        <p>{profile.bio[locale]}</p>
        {links.length > 0 && (
          <div className="facts">
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        )}
      </div>
      <section className="per">
        <header>
          <h2>{tr(locale, "Projetos entregues", "Shipped projects")}</h2>
        </header>
        {shipped.length === 0 ? (
          <div className="box">
            <p className="muted">
              {tr(
                locale,
                "Nenhum projeto publicado ainda. Adicione o primeiro em src/content/profile.ts.",
                "No projects published yet. Add the first one in src/content/profile.ts.",
              )}
            </p>
          </div>
        ) : (
          <div className="grid2">
            {shipped.map((i) => {
              const c = courses.find((x) => x.code === i.course);
              return (
                <article className="box" key={i.url}>
                  <div className="code">{i.course}{c ? ` · ${c.title[locale]}` : ""}</div>
                  <h3 style={{ margin: "6px 0" }}>
                    <a href={i.url}>{i.title[locale]}</a>
                  </h3>
                  <p>{i.summary[locale]}</p>
                  <div className="tags">
                    {i.stack.map((s) => (
                      <span className="chip" key={s}>{s}</span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      <section className="per">
        <header>
          <h2>{tr(locale, "O que estou estudando", "What I am studying")}</h2>
          <p>
            {tr(
              locale,
              "Um currículo próprio de Forward Deployed Engineering, com cursos abertos de Harvard, MIT, Stanford, Berkeley e USP.",
              "A self-directed Forward Deployed Engineering curriculum built on open courses from Harvard, MIT, Stanford, Berkeley and USP.",
            )}
          </p>
        </header>
        <div className="grid2">
          {periods.slice(1).map((p) => (
            <div className="box" key={p.id}>
              <div className="eyebrow">{p.name[locale]}</div>
              <h3>{p.title[locale]}</h3>
              <ul>
                {p.courses.map((c) => (
                  <li key={c.code}>{c.title[locale]}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

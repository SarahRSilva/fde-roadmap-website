"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { courses, homeOf, programHref, resKey, slug } from "@/lib/curriculum";
import { update, useStore } from "@/lib/store";
import LogForm from "./LogForm";
import Tutor from "./Tutor";

export default function CourseView({ locale, code }: { locale: Locale; code: string }) {
  const st = useStore();
  const c = courses.find((x) => x.code === code)!;
  const { program, period: p } = homeOf(code);
  const idx = courses.indexOf(c);
  const prev = courses[idx - 1];
  const next = courses[idx + 1];
  const logged = st.log.filter((l) => l.code === code).reduce((a, l) => a + l.hours, 0);
  const resDone = c.resources.filter((_, i) => st.res[resKey(code, i)]).length;
  return (
    <>
      <div className="hero">
        <div className="eyebrow">
          <Link href={`/${locale}${programHref(program)}#${p.id}`}>{program.featured ? "" : `${program.title[locale]} · `}{p.name[locale]} · {p.title[locale]}</Link>
        </div>
        <h1 style={{ marginTop: 8 }}>{c.title[locale]}</h1>
        <p>{c.why[locale]}</p>
        <div className="facts">
          <span><b>{c.code}</b></span>
          <span><b>{c.hours} h</b> {tr(locale, "estimadas", "estimated")}</span>
          <span><b>{Math.round(logged * 100) / 100} h</b> {tr(locale, "registradas", "logged")}</span>
          <span><b>{resDone}/{c.resources.length}</b> {tr(locale, "materiais", "materials")}</span>
          <span>{c.kind === "required" ? tr(locale, "Obrigatória", "Required") : tr(locale, "Eletiva", "Elective")}</span>
        </div>
      </div>

      <h2 style={{ marginTop: 28 }}>{tr(locale, "Materiais", "Materials")}</h2>
      <ul className="res">
        {c.resources.map((r, i) => {
          const k = resKey(code, i);
          return (
            <li key={k}>
              <input
                type="checkbox"
                id={`res-${i}`}
                checked={!!st.res[k]}
                onChange={() => update((s) => ({ ...s, res: { ...s.res, [k]: !s.res[k] } }))}
                aria-label={tr(locale, "Material concluído", "Material done")}
              />
              <div>
                <div className="inst">{r.inst}</div>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener noreferrer">
                    {r.title[locale]}
                  </a>
                ) : (
                  <strong>{r.title[locale]}</strong>
                )}
                <div className="note">{r.note[locale]}</div>
              </div>
              <span className="chips">
                <span className={`chip ${r.lang.toLowerCase()}`}>{r.lang}</span>
                <span className="chip">{r.format[locale]}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="ent">
        <b>{tr(locale, "Entrega", "Deliverable")}</b>
        {c.deliverable[locale]}
      </p>

      <div className="box">
        <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 600 }}>
          <input
            type="checkbox"
            id="course-done"
            checked={!!st.done[code]}
            onChange={() => update((s) => ({ ...s, done: { ...s.done, [code]: !s.done[code] } }))}
          />
          {tr(locale, "Disciplina concluída", "Course completed")}
        </label>
        <div style={{ marginTop: 14 }}>
          <LogForm locale={locale} code={code} />
        </div>
      </div>

      <div className="box">
        <h3>
          <label htmlFor="notes">{tr(locale, "Suas anotações", "Your notes")}</label>
        </h3>
        <textarea
          id="notes"
          value={st.notes[code] ?? ""}
          onChange={(e) => update((s) => ({ ...s, notes: { ...s.notes, [code]: e.target.value } }))}
          placeholder={tr(locale, "Resumos, dúvidas, links, plano da entrega…", "Summaries, questions, links, deliverable plan…")}
        />
        <p className="muted" style={{ fontSize: ".85rem", margin: "6px 0 0" }}>
          {tr(locale, "Salvo automaticamente.", "Saved automatically.")}
        </p>
      </div>

      <Tutor locale={locale} code={code} />

      <div className="facts" style={{ justifyContent: "space-between" }}>
        {prev ? <Link href={`/${locale}/course/${slug(prev.code)}`}>← {prev.code} {prev.title[locale]}</Link> : <span />}
        {next ? <Link href={`/${locale}/course/${slug(next.code)}`}>{next.code} {next.title[locale]} →</Link> : <span />}
      </div>
    </>
  );
}

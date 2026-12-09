"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { periodCourses, programById, programCourses, programHours, programs } from "@/lib/curriculum";
import { useStore } from "@/lib/store";
import CourseRow from "./CourseRow";

export default function ProgramView({ locale, id }: { locale: Locale; id: string }) {
  const st = useStore();
  const p = programById(id)!;
  const cs = programCourses(p);
  const h = programHours(p);
  const done = cs.filter((c) => st.done[c.code]).length;
  const pct = Math.round((done / cs.length) * 100);
  const shared = cs.filter((c) => programs.some((o) => o.id !== p.id && programCourses(o).some((x) => x.code === c.code))).length;
  return (
    <>
      <div className="hero">
        <div className="eyebrow">
          <Link href={`/${locale}/tracks`}>{tr(locale, "Graduações e cursos", "Programs and courses")}</Link>
        </div>
        <h1 style={{ marginTop: 8 }}>
          {tr(locale, "Formação em ", "A degree in ")}
          <mark>{p.title[locale]}</mark>
        </h1>
        <p>{p.desc[locale]}</p>
        <div className="facts">
          <span><b>{h.count}</b> {tr(locale, "disciplinas", "disciplines")}</span>
          <span><b>{h.required} h</b> {tr(locale, "obrigatórias", "required")}</span>
          <span><b>{h.elective} h</b> {tr(locale, "eletivas", "elective")}</span>
          <span><b>{pct}%</b> {tr(locale, "concluído", "done")}</span>
        </div>
        <div className="bar" style={{ marginTop: 12 }} aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </div>
        {shared > 0 && (
          <p className="muted" style={{ fontSize: ".92rem" }}>
            {tr(
              locale,
              `${shared} disciplinas são compartilhadas com outras graduações do site. O que você concluir conta em todas.`,
              `${shared} disciplines are shared with other programs on this site. Whatever you complete counts in all of them.`,
            )}
          </p>
        )}
      </div>

      {p.periods.map((x) => {
        const pc = periodCourses(x);
        const d = pc.filter((c) => st.done[c.code]).length;
        return (
          <section className="per" key={x.id} id={x.id}>
            <header>
              <div className="eyebrow">
                {x.name[locale]} · {pc.reduce((a, c) => a + c.hours, 0)} h · {d}/{pc.length}
              </div>
              <h2>{x.title[locale]}</h2>
              <p>{x.desc[locale]}</p>
            </header>
            {pc.map((c) => (
              <CourseRow key={c.code} locale={locale} course={c} />
            ))}
          </section>
        );
      })}

      {p.criteria && (
        <section className="per" id="graduation">
          <header>
            <div className="eyebrow">{tr(locale, "Colação de grau", "Graduation")}</div>
            <h2>{tr(locale, "Critérios de formatura", "Graduation criteria")}</h2>
          </header>
          <div className="box">
            <ul>
              {p.criteria[locale].map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

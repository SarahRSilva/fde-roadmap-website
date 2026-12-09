"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { type Course, slug } from "@/lib/curriculum";
import { update, useStore } from "@/lib/store";

export default function CourseRow({ locale, course: c }: { locale: Locale; course: Course }) {
  const st = useStore();
  const hasPt = c.resources.some((r) => r.lang === "PT");
  return (
    <div className={`row${st.done[c.code] ? " is-done" : ""}`}>
      <input
        type="checkbox"
        id={`done-${c.code}`}
        checked={!!st.done[c.code]}
        onChange={() => update((s) => ({ ...s, done: { ...s.done, [c.code]: !s.done[c.code] } }))}
        aria-label={tr(locale, `Concluir ${c.code}`, `Mark ${c.code} done`)}
      />
      <span className="code">{c.code}</span>
      <Link className="t" href={`/${locale}/course/${slug(c.code)}`}>
        {c.title[locale]}
      </Link>
      <span className="meta">
        {hasPt && <span className="chip pt">PT</span>}
        <span className={`chip${c.kind === "elective" ? " dash" : ""}`}>
          {c.kind === "required" ? tr(locale, "Obrigatória", "Required") : tr(locale, "Eletiva", "Elective")}
        </span>
        <span className="chip mono">{c.hours} h</span>
      </span>
    </div>
  );
}

"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { trackById, trackCourses } from "@/lib/curriculum";
import { useStore } from "@/lib/store";
import CourseRow from "./CourseRow";

export default function TrackView({ locale, id }: { locale: Locale; id: string }) {
  const st = useStore();
  const t = trackById(id)!;
  const cs = trackCourses(t);
  const done = cs.filter((c) => st.done[c.code]).length;
  const pct = Math.round((done / cs.length) * 100);
  return (
    <>
      <div className="hero">
        <div className="eyebrow">
          <Link href={`/${locale}/tracks`}>{tr(locale, "Graduações e cursos", "Programs and courses")}</Link>
        </div>
        <h1 style={{ marginTop: 8 }}>{t.title[locale]}</h1>
        <p>{t.desc[locale]}</p>
        <div className="facts">
          <span><b>{cs.length}</b> {tr(locale, "disciplinas", "disciplines")}</span>
          <span><b>{cs.reduce((a, c) => a + c.hours, 0)} h</b></span>
          <span><b>{pct}%</b> {tr(locale, "concluído", "done")}</span>
        </div>
        <div className="bar" style={{ marginTop: 12 }} aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>
      <section className="per" style={{ paddingTop: 20 }}>
        {cs.map((c) => (
          <CourseRow key={c.code} locale={locale} course={c} />
        ))}
      </section>
      <footer className="note">
        {tr(locale, "Estas disciplinas também fazem parte das graduações do site. O que você concluir aqui já conta lá.", "These disciplines are also part of the site's programs. Whatever you complete here already counts there.")}{" "}
        <Link href={`/${locale}`}>{tr(locale, "Ver a formação completa", "See the full program")}</Link>
      </footer>
    </>
  );
}

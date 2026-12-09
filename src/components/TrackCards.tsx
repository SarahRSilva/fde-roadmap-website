"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { trackCourses, tracks } from "@/lib/curriculum";
import { useStore } from "@/lib/store";

export default function TrackCards({ locale, only }: { locale: Locale; only?: "others" }) {
  const st = useStore();
  const list = only === "others" ? tracks.filter((t) => !t.featured) : tracks;
  return (
    <div className="grid2">
      {list.map((t) => {
        const cs = trackCourses(t);
        const done = cs.filter((c) => st.done[c.code]).length;
        const hours = cs.reduce((a, c) => a + c.hours, 0);
        return (
          <article className="box" key={t.id}>
            <div className="eyebrow">
              {t.featured ? tr(locale, "Curso principal", "Main course") : tr(locale, "Curso", "Course")} · {cs.length} {tr(locale, "disciplinas", "disciplines")} · {hours} h
            </div>
            <h3 style={{ margin: "6px 0" }}>
              <Link href={t.featured ? `/${locale}` : `/${locale}/tracks/${t.id}`}>{t.title[locale]}</Link>
            </h3>
            <p style={{ margin: "0 0 12px" }}>{t.desc[locale]}</p>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${cs.length ? (done / cs.length) * 100 : 0}%` }} />
            </div>
            <div className="muted mono" style={{ fontSize: ".8rem", marginTop: 6 }}>
              {done}/{cs.length} {tr(locale, "concluídas", "done")}
            </div>
          </article>
        );
      })}
    </div>
  );
}

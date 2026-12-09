"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { programCourses, programHref, programs } from "@/lib/curriculum";
import { useStore } from "@/lib/store";

export default function ProgramCards({ locale, only }: { locale: Locale; only?: "others" }) {
  const st = useStore();
  const list = only === "others" ? programs.filter((p) => !p.featured) : programs;
  return (
    <div className="grid2">
      {list.map((p) => {
        const cs = programCourses(p);
        const done = cs.filter((c) => st.done[c.code]).length;
        const hours = cs.reduce((a, c) => a + c.hours, 0);
        return (
          <article className="box" key={p.id}>
            <div className="eyebrow">
              {p.featured ? tr(locale, "Graduação principal", "Main program") : tr(locale, "Graduação", "Program")} · {p.periods.length}{" "}
              {tr(locale, "períodos", "terms")} · {hours} h
            </div>
            <h3 style={{ margin: "6px 0" }}>
              <Link href={`/${locale}${programHref(p)}`}>{p.title[locale]}</Link>
            </h3>
            <p style={{ margin: "0 0 12px" }}>{p.desc[locale]}</p>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${cs.length ? (done / cs.length) * 100 : 0}%` }} />
            </div>
            <div className="muted mono" style={{ fontSize: ".8rem", marginTop: 6 }}>
              {done}/{cs.length} {tr(locale, "disciplinas concluídas", "disciplines done")}
            </div>
          </article>
        );
      })}
    </div>
  );
}

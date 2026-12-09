"use client";
import { useEffect, useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { courses } from "@/lib/curriculum";
import { today, uid, update } from "@/lib/store";

/** Registers a study session. Pass `code` to lock the course. */
export default function LogForm({ locale, code }: { locale: Locale; code?: string }) {
  const [c, setC] = useState(code ?? courses[0].code);
  const [h, setH] = useState("1");
  const [d, setD] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => setD(today()), []);
  const hours = Number(h.replace(",", "."));
  const ok = d !== "" && hours > 0 && hours <= 24;
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        update((s) => ({ ...s, log: [...s.log, { id: uid(), date: d, code: c, hours }] }));
        setSaved(true);
        setTimeout(() => setSaved(false), 1800);
      }}
    >
      {!code && (
        <label>
          {tr(locale, "Disciplina", "Course")}
          <select id="log-course" value={c} onChange={(e) => setC(e.target.value)}>
            {courses.map((x) => (
              <option key={x.code} value={x.code}>
                {x.code} · {x.title[locale]}
              </option>
            ))}
          </select>
        </label>
      )}
      <label style={{ maxWidth: 120 }}>
        {tr(locale, "Horas", "Hours")}
        <input id={`log-hours-${code ?? "any"}`} type="number" min="0.25" max="24" step="0.25" value={h} onChange={(e) => setH(e.target.value)} />
      </label>
      <label style={{ maxWidth: 180 }}>
        {tr(locale, "Data", "Date")}
        <input id={`log-date-${code ?? "any"}`} type="date" value={d} onChange={(e) => setD(e.target.value)} />
      </label>
      <button className="btn" type="submit" disabled={!ok}>
        {saved ? tr(locale, "Registrado", "Logged") : tr(locale, "Registrar estudo", "Log study time")}
      </button>
    </form>
  );
}

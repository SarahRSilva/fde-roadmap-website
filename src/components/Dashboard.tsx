"use client";
import { useRef, useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { courses, programById, programCourses, programs } from "@/lib/curriculum";
import { replaceAll, today, update, useStore, type State } from "@/lib/store";
import { useMounted } from "@/lib/useMounted";
import LogForm from "./LogForm";
import AccountBox from "./AccountBox";

const DAY = 86400000;
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function weekStart(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday
  return x;
}

export default function Dashboard({ locale }: { locale: Locale }) {
  const st = useStore();
  const mounted = useMounted();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const [prog, setProg] = useState("fde");
  if (!mounted) return <div className="hero"><h1>{tr(locale, "Painel", "Dashboard")}</h1></div>;

  const now = new Date();
  const ws = weekStart(now);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(ws.getTime());
    start.setDate(start.getDate() - 7 * (7 - i));
    const end = new Date(start.getTime());
    end.setDate(end.getDate() + 7);
    const a = iso(start), b = iso(end);
    const hours = st.log.filter((l) => l.date >= a && l.date < b).reduce((s, l) => s + l.hours, 0);
    return { label: `${String(start.getDate()).padStart(2, "0")}/${String(start.getMonth() + 1).padStart(2, "0")}`, hours };
  });
  const max = Math.max(st.hpw, ...weeks.map((w) => w.hours), 1);
  const total = st.log.reduce((s, l) => s + l.hours, 0);
  const days = new Set(st.log.map((l) => l.date));
  let streak = 0;
  for (let t = days.has(today()) ? now.getTime() : now.getTime() - DAY; days.has(iso(new Date(t))); t -= DAY) streak++;
  const pc = programCourses(programById(prog) ?? programs[0]);
  const done = courses.filter((c) => st.done[c.code]).length;
  const left = pc.filter((c) => c.kind === "required" && !st.done[c.code]).reduce((s, c) => s + c.hours, 0);
  const last4 = weeks.slice(4);
  const real = last4.reduce((s, w) => s + w.hours, 0) / 4;
  // Só confia no ritmo real com pelo menos duas semanas de histórico; antes disso usa a meta.
  const first = st.log.reduce((m, l) => (l.date < m ? l.date : m), "9999");
  const enough = real > 0 && first <= iso(new Date(now.getTime() - 14 * DAY));
  const pace = enough ? real : st.hpw;
  const weeksLeft = Math.ceil(left / pace);
  const finish = new Date(now.getTime() + weeksLeft * 7 * DAY);
  const fmt = new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : "en-US", { month: "long", year: "numeric" });
  const r1 = (n: number) => Math.round(n * 10) / 10;

  function exportData() {
    const blob = new Blob([JSON.stringify(st, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `fde-roadmap-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  async function importData(f: File) {
    try {
      const data = JSON.parse(await f.text()) as Partial<State>;
      if (typeof data !== "object" || data === null || !("done" in data)) throw new Error("shape");
      replaceAll(data);
      setMsg(tr(locale, "Backup restaurado.", "Backup restored."));
    } catch {
      setMsg(tr(locale, "Este arquivo não é um backup válido do FDE Roadmap.", "This file is not a valid FDE Roadmap backup."));
    }
  }

  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Histórico escolar", "Transcript")}</div>
        <h1>{tr(locale, "Painel", "Dashboard")}</h1>
      </div>
      <div className="tiles">
        <div className="tile"><b>{done}/{courses.length}</b><span>{tr(locale, "disciplinas concluídas", "courses completed")}</span></div>
        <div className="tile"><b>{r1(total)} h</b><span>{tr(locale, "horas registradas", "hours logged")}</span></div>
        <div className="tile"><b>{streak}</b><span>{tr(locale, streak === 1 ? "dia seguido de estudo" : "dias seguidos de estudo", streak === 1 ? "day streak" : "day streak")}</span></div>
        <div className="tile">
          <b style={{ fontSize: "1.25rem", lineHeight: "2.1rem" }}>{left === 0 ? tr(locale, "Concluído", "Complete") : fmt.format(finish)}</b>
          <span>{tr(locale, "previsão de formatura", "projected graduation")}</span>
        </div>
      </div>

      <div className="box">
        <h3>{tr(locale, "Horas por semana", "Hours per week")}</h3>
        <div className="chart" role="img" aria-label={tr(locale, "Horas estudadas nas últimas oito semanas", "Hours studied over the last eight weeks")}>
          {weeks.map((w, i) => (
            <div className={`col${i === 7 ? " now" : ""}`} key={w.label}>
              <span className="v">{w.hours > 0 ? r1(w.hours) : ""}</span>
              <div className="b" style={{ height: `${(w.hours / max) * 82}%` }} />
            </div>
          ))}
        </div>
        <div className="xl">{weeks.map((w) => <span key={w.label}>{w.label}</span>)}</div>
        <p className="muted" style={{ fontSize: ".9rem" }}>
          {left === 0
            ? tr(locale, "Carga obrigatória concluída.", "Required load complete.")
            : enough
              ? tr(locale, `Faltam ${left} h obrigatórias. No seu ritmo das últimas quatro semanas (${r1(real)} h por semana), são cerca de ${weeksLeft} semanas.`, `${left} required hours left. At your pace over the last four weeks (${r1(real)} h per week), that is about ${weeksLeft} weeks.`)
              : tr(locale, `Faltam ${left} h obrigatórias. Ainda sem duas semanas de registros, a previsão usa sua meta de ${st.hpw} h por semana: cerca de ${weeksLeft} semanas.`, `${left} required hours left. Without two weeks of logs yet, the projection uses your ${st.hpw} h per week target: about ${weeksLeft} weeks.`)}
        </p>
        <label className="label" htmlFor="prog">{tr(locale, "Previsão para a graduação", "Projection for the program")}</label>
        <select id="prog" value={prog} onChange={(e) => setProg(e.target.value)} style={{ maxWidth: 360, marginBottom: 14 }}>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>{p.title[locale]}</option>
          ))}
        </select>
        <label className="label" htmlFor="hpw">{tr(locale, `Meta semanal: ${st.hpw} h`, `Weekly target: ${st.hpw} h`)}</label>
        <input id="hpw" type="range" min={4} max={25} step={1} value={st.hpw} style={{ width: "100%", accentColor: "var(--accent)" }}
          onChange={(e) => update((s) => ({ ...s, hpw: Number(e.target.value) }))} />
      </div>

      <div className="box">
        <h3>{tr(locale, "Registrar estudo", "Log study time")}</h3>
        <LogForm locale={locale} />
      </div>

      <div className="box">
        <h3>{tr(locale, "Últimos registros", "Recent entries")}</h3>
        {st.log.length === 0 ? (
          <p className="muted">{tr(locale, "Nenhum registro ainda. O primeiro aparece aqui.", "No entries yet. Your first one shows up here.")}</p>
        ) : (
          <div className="scroll">
            <table>
              <thead><tr><th>{tr(locale, "Data", "Date")}</th><th>{tr(locale, "Disciplina", "Course")}</th><th>{tr(locale, "Horas", "Hours")}</th><th /></tr></thead>
              <tbody>
                {[...st.log].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 12).map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.date}</td>
                    <td>{l.code} · {courses.find((c) => c.code === l.code)?.title[locale]}</td>
                    <td className="mono">{l.hours}</td>
                    <td><button className="btn ghost small" onClick={() => update((s) => ({ ...s, log: s.log.filter((x) => x.id !== l.id) }))}>{tr(locale, "Remover", "Remove")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AccountBox locale={locale} />

      <div className="box">
        <h3>{tr(locale, "Backup", "Backup")}</h3>
        <p className="muted">{tr(locale, "Exporte um arquivo com tudo o que você registrou, para guardar uma cópia sua.", "Export a file with everything you have recorded, to keep your own copy.")}</p>
        <div className="form">
          <button className="btn ghost" onClick={exportData}>{tr(locale, "Exportar backup", "Export backup")}</button>
          <button className="btn ghost" onClick={() => file.current?.click()}>{tr(locale, "Restaurar backup", "Restore backup")}</button>
          <input ref={file} id="backup-file" type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ""; }} />
        </div>
        {msg && <p role="status">{msg}</p>}
      </div>
    </>
  );
}

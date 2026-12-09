"use client";
import { useState } from "react";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { skills } from "@/content/skills";
import { slug } from "@/lib/curriculum";
import { JOB_STATUSES, type JobStatus, today, uid, update, useStore } from "@/lib/store";

const STATUS: Record<JobStatus, { pt: string; en: string }> = {
  interest: { pt: "Interesse", en: "Interested" },
  applied: { pt: "Candidatura enviada", en: "Applied" },
  interview: { pt: "Em entrevistas", en: "Interviewing" },
  offer: { pt: "Oferta", en: "Offer" },
  closed: { pt: "Encerrada", en: "Closed" },
};

export default function Jobs({ locale }: { locale: Locale }) {
  const st = useStore();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Forward Deployed Engineer");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const counts = skills
    .map((s) => ({ s, n: st.jobs.filter((j) => j.tags.includes(s.id)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim()) return setErr(tr(locale, "Informe a empresa.", "Enter the company."));
    if (url && !/^https?:\/\//.test(url)) return setErr(tr(locale, "O link precisa começar com http:// ou https://.", "The link must start with http:// or https://."));
    update((s) => ({ ...s, jobs: [{ id: uid(), company: company.trim(), role: role.trim(), url, status: "interest", tags, notes: "", created: today() }, ...s.jobs] }));
    setCompany(""); setUrl(""); setTags([]); setErr("");
  }

  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Mercado", "Market")}</div>
        <h1>{tr(locale, "Vagas", "Job tracker")}</h1>
        <p>{tr(locale, "Guarde as vagas que interessam e marque o que cada uma pede. O site mostra quais requisitos se repetem e que disciplinas os cobrem.", "Save the openings you care about and tag what each asks for. The site shows which requirements repeat and which courses cover them.")}</p>
      </div>

      <form className="box" onSubmit={add}>
        <h3>{tr(locale, "Adicionar vaga", "Add an opening")}</h3>
        <div className="form">
          <label>{tr(locale, "Empresa", "Company")}<input id="job-company" type="text" value={company} onChange={(e) => setCompany(e.target.value)} /></label>
          <label>{tr(locale, "Cargo", "Role")}<input id="job-role" type="text" value={role} onChange={(e) => setRole(e.target.value)} /></label>
          <label>{tr(locale, "Link da vaga", "Posting link")}<input id="job-url" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" /></label>
        </div>
        <span className="label" style={{ marginTop: 14 }}>{tr(locale, "Requisitos pedidos", "Requirements asked")}</span>
        <div className="tags">
          {skills.map((s) => (
            <button type="button" key={s.id} className="chip" aria-pressed={tags.includes(s.id)}
              onClick={() => setTags((t) => (t.includes(s.id) ? t.filter((x) => x !== s.id) : [...t, s.id]))}>{s.label[locale]}</button>
          ))}
        </div>
        {err && <p className="err">{err}</p>}
        <button className="btn" type="submit" style={{ marginTop: 14 }}>{tr(locale, "Adicionar vaga", "Add opening")}</button>
      </form>

      <div className="box">
        <h3>{tr(locale, "Requisitos que mais se repetem", "Most repeated requirements")}</h3>
        {counts.length === 0 ? (
          <p className="muted">{tr(locale, "Adicione vagas com requisitos marcados para ver o padrão.", "Add openings with tagged requirements to see the pattern.")}</p>
        ) : (
          <div className="scroll"><table>
            <thead><tr><th>{tr(locale, "Requisito", "Requirement")}</th><th>{tr(locale, "Vagas", "Openings")}</th><th>{tr(locale, "Disciplinas que cobrem", "Courses that cover it")}</th></tr></thead>
            <tbody>{counts.map(({ s, n }) => (
              <tr key={s.id}><td>{s.label[locale]}</td><td className="mono">{n}</td>
                <td><span className="tags">{s.courses.map((c) => (
                  <Link key={c} className={`chip${st.done[c] ? " pt" : ""}`} href={`/${locale}/course/${slug(c)}`}>{c}{st.done[c] ? " ✓" : ""}</Link>
                ))}</span></td></tr>
            ))}</tbody>
          </table></div>
        )}
      </div>

      <div className="box">
        <h3>{tr(locale, "Suas vagas", "Your openings")} ({st.jobs.length})</h3>
        {st.jobs.length === 0 ? (
          <p className="muted">{tr(locale, "Nenhuma vaga salva ainda.", "No openings saved yet.")}</p>
        ) : (
          <div className="scroll"><table>
            <thead><tr><th>{tr(locale, "Empresa", "Company")}</th><th>{tr(locale, "Situação", "Status")}</th><th>{tr(locale, "Requisitos", "Requirements")}</th><th>{tr(locale, "Anotações", "Notes")}</th><th /></tr></thead>
            <tbody>{st.jobs.map((j) => (
              <tr key={j.id}>
                <td><strong>{j.url ? <a href={j.url} target="_blank" rel="noopener noreferrer">{j.company}</a> : j.company}</strong><br /><span className="muted">{j.role}</span><br /><span className="mono muted" style={{ fontSize: ".75rem" }}>{j.created}</span></td>
                <td style={{ minWidth: 170 }}><select aria-label={tr(locale, "Situação", "Status")} value={j.status} onChange={(e) => update((s) => ({ ...s, jobs: s.jobs.map((x) => (x.id === j.id ? { ...x, status: e.target.value as JobStatus } : x)) }))}>
                  {JOB_STATUSES.map((k) => <option key={k} value={k}>{STATUS[k][locale]}</option>)}</select></td>
                <td><span className="tags">{j.tags.map((t) => <span className="chip" key={t}>{skills.find((s) => s.id === t)?.label[locale] ?? t}</span>)}</span></td>
                <td style={{ minWidth: 200 }}><input type="text" aria-label={tr(locale, "Anotações", "Notes")} value={j.notes} onChange={(e) => update((s) => ({ ...s, jobs: s.jobs.map((x) => (x.id === j.id ? { ...x, notes: e.target.value } : x)) }))} /></td>
                <td><button className="btn ghost small" onClick={() => { if (window.confirm(tr(locale, `Excluir a vaga da ${j.company}?`, `Delete the ${j.company} opening?`))) update((s) => ({ ...s, jobs: s.jobs.filter((x) => x.id !== j.id) })); }}>{tr(locale, "Excluir", "Delete")}</button></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </>
  );
}

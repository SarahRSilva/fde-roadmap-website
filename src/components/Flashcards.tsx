"use client";
import { useState } from "react";
import { type Locale, tr } from "@/lib/i18n";
import { cards, categories, type Card } from "@/content/interview";
import { update, useStore } from "@/lib/store";

type Filter = "all" | "review" | Card["cat"];

export default function Flashcards({ locale }: { locale: Locale }) {
  const st = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const list = cards.filter((c) => (filter === "all" ? true : filter === "review" ? st.cards[c.id] !== "know" : c.cat === filter));
  const card = list[i % Math.max(list.length, 1)];
  const known = cards.filter((c) => st.cards[c.id] === "know").length;
  const go = (n: number) => { setOpen(false); setI((x) => (x + n + list.length) % Math.max(list.length, 1)); };
  const mark = (v: "know" | "review") => { update((s) => ({ ...s, cards: { ...s.cards, [card.id]: v } })); if (filter !== "review" || v !== "know") go(1); else setOpen(false); };
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: tr(locale, "Todas", "All") },
    { id: "review", label: tr(locale, "Para revisar", "To review") },
    ...(Object.keys(categories) as Card["cat"][]).map((k) => ({ id: k as Filter, label: categories[k][locale] })),
  ];
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Preparação", "Prep")}</div>
        <h1>{tr(locale, "Banco de entrevistas", "Interview bank")}</h1>
        <p>{tr(locale, "Perguntas de treino no estilo dos processos de FDE. Responda em voz alta, em inglês, antes de abrir o gabarito.", "Practice questions in the style of FDE hiring loops. Answer out loud before opening the guidance.")}</p>
        <div className="facts"><span><b>{known}/{cards.length}</b> {tr(locale, "dominadas", "mastered")}</span></div>
      </div>
      <div className="tags" style={{ marginTop: 18 }}>
        {filters.map((f) => (
          <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setI(0); setOpen(false); }}>{f.label}</button>
        ))}
      </div>
      {!card ? (
        <div className="box"><p className="muted">{tr(locale, "Nada para revisar aqui. Escolha outro filtro.", "Nothing to review here. Pick another filter.")}</p></div>
      ) : (
        <div className="card">
          <div className="eyebrow">{categories[card.cat][locale]} · {(i % list.length) + 1}/{list.length}{st.cards[card.id] === "know" ? ` · ${tr(locale, "dominada", "mastered")}` : ""}</div>
          <div className="q">{card.q[locale]}</div>
          {open ? (
            <>
              <p className="ent" style={{ margin: 0 }}><b>{tr(locale, "Como estruturar a resposta", "How to structure the answer")}</b>{card.a[locale]}</p>
              <div className="form">
                <button className="btn" onClick={() => mark("know")}>{tr(locale, "Sei responder", "I can answer this")}</button>
                <button className="btn ghost" onClick={() => mark("review")}>{tr(locale, "Revisar depois", "Review later")}</button>
              </div>
            </>
          ) : (
            <div className="form">
              <button className="btn" onClick={() => setOpen(true)}>{tr(locale, "Ver gabarito", "Show guidance")}</button>
              <button className="btn ghost" onClick={() => go(-1)}>{tr(locale, "Anterior", "Previous")}</button>
              <button className="btn ghost" onClick={() => go(1)}>{tr(locale, "Próxima", "Next")}</button>
            </div>
          )}
        </div>
      )}
      <footer className="note">{tr(locale, "São perguntas de estudo escritas para este site, não perguntas reais de empresas. Edite em src/content/interview.ts.", "These are study questions written for this site, not real company questions. Edit them in src/content/interview.ts.")}</footer>
    </>
  );
}

"use client";
import Link from "next/link";
import { type Locale, tr } from "@/lib/i18n";
import { fdeCourses as courses, electiveHours, periods, requiredHours } from "@/lib/curriculum";
import { useStore } from "@/lib/store";
import CourseRow from "./CourseRow";
import TrackCards from "./TrackCards";
import ProgramCards from "./ProgramCards";

export default function CurriculumView({ locale }: { locale: Locale }) {
  const st = useStore();
  const doneCount = courses.filter((c) => st.done[c.code]).length;
  const pct = Math.round((doneCount / courses.length) * 100);
  return (
    <>
      <div className="hero">
        <div className="eyebrow">{tr(locale, "Grade curricular · edição 2026/2", "Curriculum · 2026/2 edition")}</div>
        <h1>
          {tr(locale, "Formação em ", "A degree in ")}
          <mark>Forward Deployed</mark> Engineering
        </h1>
        <p>
          {tr(
            locale,
            `Um roteiro de estudos montado como uma graduação: ${periods.length} períodos e ${courses.length} disciplinas, com material exclusivamente de universidades (Harvard, MIT, Stanford, Berkeley, Princeton, Carnegie Mellon, USP e outras) e uma entrega prática em cada uma.`,
            `A study plan built like a degree: ${periods.length} terms and ${courses.length} courses, using material only from universities (Harvard, MIT, Stanford, Berkeley, Princeton, Carnegie Mellon, USP and others), with a practical deliverable in each.`,
          )}
        </p>
        <div className="facts">
          <span><b>{courses.length}</b> {tr(locale, "disciplinas", "courses")}</span>
          <span><b>{requiredHours} h</b> {tr(locale, "obrigatórias", "required")}</span>
          <span><b>{electiveHours} h</b> {tr(locale, "eletivas", "elective")}</span>
          <span><b>{pct}%</b> {tr(locale, "concluído", "done")}</span>
        </div>
        <div className="bar" style={{ marginTop: 12 }} aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      <section className="per" id="courses">
        <header>
          <div className="eyebrow">{tr(locale, "Catálogo", "Catalog")}</div>
          <h2>{tr(locale, "Outras graduações e cursos", "Other programs and courses")}</h2>
          <p>{tr(locale, "A formação em FDE é o foco do site. Ao lado dela há outras graduações completas e cursos menores, montados com o mesmo catálogo de disciplinas: o que você concluir conta em todos.", "The FDE program is the site's focus. Next to it are other full programs and smaller courses built from the same catalog of disciplines: whatever you complete counts in all of them.")}</p>
        </header>
        <ProgramCards locale={locale} only="others" />
        <h3 style={{ margin: "26px 0 0" }}>{tr(locale, "Cursos livres", "Short courses")}</h3>
        <TrackCards locale={locale} />
      </section>

      <section className="per" id="start">
        <header>
          <div className="eyebrow">{tr(locale, "Antes de começar", "Before you start")}</div>
          <h2>{tr(locale, "Por onde começar", "Where to start")}</h2>
          <p>{tr(locale, "A grade serve para qualquer ponto de partida. Escolha o seu.", "The curriculum works from any starting point. Pick yours.")}</p>
        </header>
        <div className="grid2">
          <div className="box">
            <h3>{tr(locale, "Nunca programei", "I have never coded")}</h3>
            <p>{tr(locale, "Faça o CC50 inteiro (na FDE-101) antes de tudo e siga a grade na ordem, sem pular aulas. Conte com alguns meses a mais.", "Take all of CS50 (linked in FDE-101) first, then follow the curriculum in order without skipping lectures. Allow a few extra months.")}</p>
            <Link href={`/${locale}/course/fde-101`}>{tr(locale, "Ir para a FDE-101", "Go to FDE-101")}</Link>
          </div>
          <div className="box">
            <h3>{tr(locale, "Já programo", "I already code")}</h3>
            <p>{tr(locale, "Trate o 1º período como prova de dispensa: faça os problem sets e as entregas, e assista só ao que travar.", "Treat Term 1 as a placement test: do the problem sets and deliverables, and watch only what blocks you.")}</p>
            <Link href={`/${locale}/course/fde-104`}>{tr(locale, "Ir para a FDE-104", "Go to FDE-104")}</Link>
          </div>
          <div className="box">
            <h3>{tr(locale, "Já trabalho com IA", "I already work with AI")}</h3>
            <p>{tr(locale, "Marque como concluído o que já domina e concentre-se nos períodos de agentes em produção e de trabalho com cliente.", "Mark what you already know as done and focus on the terms on agents in production and customer work.")}</p>
            <Link href={`/${locale}/course/fde-401`}>{tr(locale, "Ir para a FDE-401", "Go to FDE-401")}</Link>
          </div>
        </div>
      </section>

      {periods.map((p) => {
        const d = p.courses.filter((c) => st.done[c.code]).length;
        return (
          <section className="per" key={p.id} id={p.id}>
            <header>
              <div className="eyebrow">
                {p.name[locale]} · {p.courses.reduce((a, c) => a + c.hours, 0)} h · {d}/{p.courses.length}
              </div>
              <h2>{p.title[locale]}</h2>
              <p>{p.desc[locale]}</p>
            </header>
            {p.courses.map((c) => (
              <CourseRow key={c.code} locale={locale} course={c} />
            ))}
          </section>
        );
      })}

      <section className="per" id="graduation">
        <header>
          <div className="eyebrow">{tr(locale, "Colação de grau", "Graduation")}</div>
          <h2>{tr(locale, "Critérios de formatura", "Graduation criteria")}</h2>
        </header>
        <div className="box">
          <ul>
            <li>{tr(locale, "Um projeto com IA implantado para um usuário real, com números de avaliação.", "An AI project deployed for a real user, with evaluation numbers.")}</li>
            <li>{tr(locale, "Um documento de escopo e um de passagem, em inglês, para leitores não técnicos.", "A scope document and a handoff document, in English, for non-technical readers.")}</li>
            <li>{tr(locale, "Uma demo gravada de cinco minutos em inglês.", "A recorded five-minute demo in English.")}</li>
            <li>{tr(locale, "Quarenta problemas de algoritmos resolvidos em Python.", "Forty algorithm problems solved in Python.")}</li>
            <li>{tr(locale, "Uma resposta ensaiada para: conte sobre uma vez em que o cliente pediu a coisa errada.", "A rehearsed answer to: tell me about a time the customer asked for the wrong thing.")}</li>
          </ul>
        </div>
        <footer className="note">
          {tr(
            locale,
            "Cargas horárias são estimativas para quem já programa; quem está começando deve contar com mais tempo. Sem conta, seu progresso fica salvo apenas neste navegador; crie uma conta para guardá-lo.",
            "Hours are estimates for someone who already codes; beginners should allow more time. Without an account, your progress is saved in this browser only; create an account to keep it.",
          )}
        </footer>
      </section>
    </>
  );
}

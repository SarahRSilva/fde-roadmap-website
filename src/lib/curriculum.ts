import data from "@/content/curriculum.json";
import type { L10n } from "./i18n";

export type Resource = {
  inst: string;
  title: L10n;
  lang: "PT" | "EN";
  format: L10n;
  url: string | null;
  note: L10n;
};
export type Course = {
  code: string;
  hours: number;
  kind: "required" | "elective";
  title: L10n;
  why: L10n;
  deliverable: L10n;
  resources: Resource[];
};
export type Period = { id: string; name: L10n; title: L10n; desc: L10n; courses: Course[] };
export type Track = { id: string; featured: boolean; title: L10n; desc: L10n; courses: string[] };
export type ProgramPeriod = { id: string; name: L10n; title: L10n; desc: L10n; courses: string[] };
export type Program = {
  id: string;
  featured: boolean;
  title: L10n;
  desc: L10n;
  criteria?: { pt: string[]; en: string[] };
  periods: ProgramPeriod[];
};

// A formação em FDE é o curso principal e define a maior parte do catálogo.
export const periods = data.periods as Period[];
export const fdeCourses = periods.flatMap((p) => p.courses);
// Disciplinas que só existem em outras graduações (ex.: SE-xxx).
const extraCourses = data.extraCourses as Course[];
/** Catálogo inteiro. O progresso é por disciplina, então vale em todo curso ou graduação que a inclui. */
export const courses = [...fdeCourses, ...extraCourses];

export const programs: Program[] = [
  {
    id: "fde",
    featured: true,
    title: { pt: "Forward Deployed Engineering", en: "Forward Deployed Engineering" },
    desc: {
      pt: "A formação completa, do fundamento à implantação no cliente. É o curso principal do site.",
      en: "The full program, from fundamentals to deploying at a customer. This is the site's main course.",
    },
    periods: periods.map((p) => ({ id: p.id, name: p.name, title: p.title, desc: p.desc, courses: p.courses.map((c) => c.code) })),
  },
  ...(data.programs as Program[]).map((p) => ({ ...p, featured: false })),
];
export const programById = (id: string) => programs.find((p) => p.id === id);
export const programHref = (p: Program) => (p.featured ? "" : `/programs/${p.id}`);
const byCode = (code: string) => courses.find((c) => c.code === code);
export const programCourses = (p: Program) =>
  [...new Set(p.periods.flatMap((x) => x.courses))].map(byCode).filter(Boolean) as Course[];
export const periodCourses = (x: ProgramPeriod) => x.courses.map(byCode).filter(Boolean) as Course[];

export const tracks = data.tracks as Track[];
export const trackById = (id: string) => tracks.find((t) => t.id === id);
export const trackCourses = (t: Track) => t.courses.map(byCode).filter(Boolean) as Course[];

export const slug = (code: string) => code.toLowerCase();
export const bySlug = (s: string) => courses.find((c) => slug(c.code) === s.toLowerCase());
export const resKey = (code: string, i: number) => `${code}#${i}`;

/** Onde a disciplina "mora": a graduação e o período em que aparece primeiro (FDE tem prioridade). */
export function homeOf(code: string): { program: Program; period: ProgramPeriod } {
  for (const program of programs) {
    const period = program.periods.find((x) => x.courses.includes(code));
    if (period) return { program, period };
  }
  throw new Error(`course ${code} is in no program`);
}
const sum = (cs: Course[], kind: Course["kind"]) => cs.filter((c) => c.kind === kind).reduce((a, c) => a + c.hours, 0);
export const requiredHours = sum(fdeCourses, "required");
export const electiveHours = sum(fdeCourses, "elective");
export const programHours = (p: Program) => {
  const cs = programCourses(p);
  return { required: sum(cs, "required"), elective: sum(cs, "elective"), count: cs.length };
};

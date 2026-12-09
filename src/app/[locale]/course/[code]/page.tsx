import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { bySlug, courses, slug } from "@/lib/curriculum";
import CourseView from "@/components/CourseView";

type Props = { params: Promise<{ locale: string; code: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => courses.map((c) => ({ locale, code: slug(c.code) })));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, code } = await params;
  const c = bySlug(code);
  return { title: c && isLocale(locale) ? `${c.code} ${c.title[locale]}` : "FDE" };
}
export default async function Page({ params }: Props) {
  const { locale, code } = await params;
  const c = bySlug(code);
  if (!isLocale(locale) || !c) notFound();
  return <CourseView locale={locale} code={c.code} />;
}

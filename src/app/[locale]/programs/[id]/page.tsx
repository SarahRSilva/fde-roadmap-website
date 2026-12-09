import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { programById, programs } from "@/lib/curriculum";
import ProgramView from "@/components/ProgramView";

type Props = { params: Promise<{ locale: string; id: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  // A graduação principal (FDE) fica na página inicial.
  return locales.flatMap((locale) => programs.filter((p) => !p.featured).map((p) => ({ locale, id: p.id })));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const p = programById(id);
  return { title: p && isLocale(locale) ? p.title[locale] : "Programa" };
}
export default async function Page({ params }: Props) {
  const { locale, id } = await params;
  const p = programById(id);
  if (!isLocale(locale) || !p || p.featured) notFound();
  return <ProgramView locale={locale} id={id} />;
}

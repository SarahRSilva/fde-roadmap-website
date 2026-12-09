import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { trackById, tracks } from "@/lib/curriculum";
import TrackView from "@/components/TrackView";

type Props = { params: Promise<{ locale: string; id: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => tracks.map((t) => ({ locale, id: t.id })));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const t = trackById(id);
  return { title: t && isLocale(locale) ? t.title[locale] : "FDE" };
}
export default async function Page({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !trackById(id)) notFound();
  return <TrackView locale={locale} id={id} />;
}

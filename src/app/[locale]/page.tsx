import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import CurriculumView from "@/components/CurriculumView";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CurriculumView locale={locale} />;
}

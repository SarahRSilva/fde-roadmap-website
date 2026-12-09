import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import AuthForm from "@/components/AuthForm";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AuthForm locale={locale} mode="signup" />;
}

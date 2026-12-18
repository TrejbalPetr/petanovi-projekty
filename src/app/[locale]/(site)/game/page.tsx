import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SITE_NAME, localeAlternates } from "@/lib/site";
import LightsOut from "./LightsOut";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = `${t("gameTitle")} — ${SITE_NAME}`;
  const description = t("gameDescription");
  return {
    title,
    description,
    alternates: localeAlternates(locale, "/game"),
    openGraph: { title, description },
  };
}

export default function GamePage() {
  return <LightsOut />;
}

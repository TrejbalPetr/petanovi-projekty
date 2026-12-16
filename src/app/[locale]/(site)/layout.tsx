import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { getSocials } from "@/lib/siteSettings";
import { getHomepageSettings } from "@/lib/posts";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "cs" | "en")) {
    notFound();
  }

  const messages = await getMessages();
  // Odkazy a texty z Keystatic — Header/Footer jsou klientské, tak jim je pošleme
  const socials = getSocials();
  const { footerDescription } = getHomepageSettings(locale);

  return (
    <NextIntlClientProvider messages={messages}>
      <ScrollToTop />
      <div className="relative flex flex-col min-h-screen">
        <Header socials={socials} />
        <main className="flex-1">{children}</main>
        <Footer socials={socials} description={footerDescription} />
      </div>
    </NextIntlClientProvider>
  );
}

import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { getAllPosts, getHomepageSettings, getPageContent } from "@/lib/posts";
import { colors, mono, sans } from "@/lib/typography";
import HeroSection from "@/components/HeroSection";
import BlueprintGrid from "@/components/BlueprintGrid";
import SectionLabel from "@/components/SectionLabel";
import ArticleCard from "@/components/ArticleCard";
import AboutSection from "@/components/AboutSection";
import ContactForm from "@/components/ContactForm";
import { AUTHOR_NAME, SITE_NAME, SITE_URL, localeAlternates } from "@/lib/site";
import { getSocials } from "@/lib/siteSettings";

const MORE_POSTS_LIMIT = 6;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const data = getPageContent(locale === "en" ? "homepage-en" : "homepage")?.data ?? {};
  const csData = getPageContent("homepage")?.data ?? {};
  const pick = (v: unknown) => (typeof v === "string" && v ? v : undefined);

  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const title = pick(data.metaTitle) ?? tMeta("siteName");
  const description = pick(data.metaDescription) ?? tMeta("siteDescription");
  const ogImage = pick(data.ogImage) ?? pick(csData.ogImage);
  return {
    title: { absolute: title },
    description,
    alternates: localeAlternates(locale),
    openGraph: {
      title,
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("blog");
  const tContact = await getTranslations("contact");
  const posts = getAllPosts(locale);
  const latestPost = posts[0];
  const otherPosts = posts.slice(1, 1 + MORE_POSTS_LIMIT);
  const settings = getHomepageSettings(locale);

  // Strukturovaná data pro Google — web a jeho autor
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/${locale}`, inLanguage: locale },
      {
        "@type": "Person",
        name: AUTHOR_NAME,
        url: `${SITE_URL}/${locale}#o-mne`,
        image: `${SITE_URL}${settings.aboutPhoto}`,
        sameAs: getSocials().map((s) => s.href),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {latestPost ? (
        <HeroSection post={latestPost} tagline={settings.tagline} />
      ) : (
        <div style={{ padding: "5rem 4rem", textAlign: "center", color: colors.textSecondary }}>
          {t("noArticles")}
        </div>
      )}

      {otherPosts.length > 0 && (
        <section className="px-4 sm:px-8" style={{ paddingTop: "3rem", paddingBottom: "4rem" }}>
          <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
            <div className="flex items-center justify-between" style={{ marginBottom: "2rem" }}>
              <SectionLabel text={t("moreArticles")} />
              <Link href="/blog" className="font-mono" style={{ color: colors.yellow, textDecoration: "none", fontSize: mono.xs, letterSpacing: "0.1em" }}>
                {t("allArticles")} —&gt;
              </Link>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.5rem" }}>
              {otherPosts.map((post) => (
                <ArticleCard key={post.slug} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      <AboutSection settings={settings} />

      <section id="kontakt" className="px-4 sm:px-8" style={{ position: "relative", paddingTop: "4rem", paddingBottom: "5rem", borderTop: `1px solid ${colors.borderMedium}`, scrollMarginTop: "5rem" }}>
        <BlueprintGrid className="blueprint-grid--spot" />
        <div style={{ position: "relative", zIndex: 1, maxWidth: "1000px", margin: "0 auto" }}>
          <SectionLabel as="p" text={tContact("sectionHeader")} style={{ marginBottom: "2rem" }} />
          <div className="grid md:grid-cols-2" style={{ gap: "3rem", alignItems: "start" }}>
            <div>
              <h2 style={{ fontSize: sans.h1, fontWeight: 700, color: colors.textPrimary, letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "2rem" }}>
                {settings.contactHeading}
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {settings.contactDescription.split("\n").map((line, i) => (
                  <p key={i} style={{ color: colors.textSecondary, fontSize: sans.base, lineHeight: 1.7, margin: 0 }}>{line}</p>
                ))}
              </div>
            </div>
            <div>
              <ContactForm
                nameLabel={settings.contactNameLabel}
                emailLabel={settings.contactEmailLabel}
                messageLabel={settings.contactMessageLabel}
                consentLabel={settings.contactConsentLabel}
                btnSubmit={settings.contactBtnSubmit}
                successMessage={settings.contactSuccessMessage}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

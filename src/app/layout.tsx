import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { getLocale } from "next-intl/server";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Peťanovi Projekty",
  description: "Technický blog o DIY projektech, expedicích a recenzích.",
  metadataBase: new URL(SITE_URL),
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/rss.xml", title: "Peťanovi Projekty (CS)" },
        { url: "/rss-en.xml", title: "Peťanovi Projekty (EN)" },
      ],
    },
  },
};

// Tmavé lišty prohlížeče (Safari/Chrome na mobilu) místo výchozích bílých
export const viewport: Viewport = {
  themeColor: "#0F2847",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body
        className="antialiased"
        style={{ background: "linear-gradient(to bottom, #0F2847 0%, #08182A 100%)", color: "#E3E3E3", minHeight: "100vh" }}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}

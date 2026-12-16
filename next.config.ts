import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.1.4"],
  // Stránka "O projektu" se přesunula do sekce na homepage
  async redirects() {
    return [
      { source: "/:locale(cs|en)/o-projektu", destination: "/:locale#o-mne", permanent: true },
      { source: "/o-projektu", destination: "/cs#o-mne", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);

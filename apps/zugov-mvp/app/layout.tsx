import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getCopy } from "@/lib/i18n/server";

/* One superfamily, three voices. Self-hosted at build time: an app that keeps
   its readers' text off other people's servers should not phone a font CDN. */
const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
});
const plexSerif = IBM_Plex_Serif({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600"],
  variable: "--font-plex-serif",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

const SITE = process.env.ZUGOV_PUBLIC_ORIGIN?.trim() || "https://zugov.xyz";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, copy } = await getCopy();
  const title = `${copy.app.title}. ${copy.app.tagline}`;
  return {
    metadataBase: new URL(SITE),
    title: { default: title, template: `%s · ${copy.app.title}` },
    description: copy.app.description,
    applicationName: copy.app.title,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: copy.app.title,
      title,
      description: copy.app.description,
      url: "/",
      locale: locale === "tr" ? "tr_TR" : "en_US",
    },
    twitter: { card: "summary", title, description: copy.app.description },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getCopy();
  return (
    <html lang={locale} className={`${plexSans.variable} ${plexSerif.variable} ${plexMono.variable}`}>
      <body className="min-h-[100dvh]">
        <Providers locale={locale}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}

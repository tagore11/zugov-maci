import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getCopy } from "@/lib/i18n/server";
import { LOCALE_TAGS } from "@/lib/i18n/locale";

/* One superfamily, three voices. Plex covers Latin and Cyrillic. Chinese falls
   back to the reader's own system font, which is what they read everything
   else in, instead of shipping several megabytes of glyphs to every visitor.
   One superfamily, three voices. Self-hosted at build time: an app that keeps
   its readers' text off other people's servers should not phone a font CDN. */
const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
});
const plexSerif = IBM_Plex_Serif({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "600"],
  variable: "--font-plex-serif",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext", "cyrillic"],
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
      locale: LOCALE_TAGS[locale].replace("-", "_"),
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

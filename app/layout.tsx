import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Sofia_Sans, JetBrains_Mono } from "next/font/google";
import { SITE } from "@/lib/site";
import { asset } from "@/lib/asset";
import "./globals.css";

const shoulders = Big_Shoulders({
  variable: "--font-shoulders",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  // next/font has no metrics for this family, so say so instead of warning on every build
  adjustFontFallback: false,
});
const sofia = Sofia_Sans({ variable: "--font-sofia", subsets: ["latin", "latin-ext"] });
const jet = JetBrains_Mono({ variable: "--font-jet", subsets: ["latin", "latin-ext"] });

const DESCRIPTION =
  "Fade, prerje klasike dhe mjekër në Pejë. Përballë Furrës Flamuri, në rrugën Adem Jashari. E hënë–e shtunë 09:00–20:00. Termin: 049 244 405.";

export const metadata: Metadata = {
  // Share images need absolute URLs. Point this at the shop's own domain if it gets one.
  metadataBase: new URL("https://artkelmendi.github.io"),
  title: "Barber Shop Kreshniku — Pejë",
  description: DESCRIPTION,
  openGraph: {
    title: "Barber Shop Kreshniku — Pejë",
    description: DESCRIPTION,
    images: [{ url: asset("/og.jpg"), width: 1200, height: 630, alt: "Barber Shop Kreshniku, Pejë" }],
    locale: "sq_AL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
};

// Runs before first paint: hide the hero pieces the intro animates in, and flag weak
// devices (few cores / little memory / data saver) as html.lowfx so every effect can read it
// from the start. Falls back to fully visible content if the app never boots.
const BOOT = `(function(){var d=document.documentElement,n=navigator;d.classList.add('js');
if((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=4||(n.connection&&n.connection.saveData))d.classList.add('lowfx');
var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!r&&location.search.indexOf('nointro')<0){d.classList.add('intro');}
setTimeout(function(){d.classList.remove('intro');if(!window.__hairOk)d.classList.remove('js');},4500);})();`;

const LD = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: SITE.name,
  telephone: "+38349244405",
  image: asset("/img/cuts/skin-fade.webp"),
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rr. Adem Jashari (përballë Furrës Flamuri)",
    addressLocality: "Pejë",
    postalCode: "30000",
    addressCountry: "XK",
  },
  geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "20:00",
    },
  ],
  hasMap: SITE.maps,
  sameAs: [SITE.instagram, SITE.threads],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${shoulders.variable} ${sofia.variable} ${jet.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(LD) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

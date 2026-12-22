import type { Metadata, Viewport } from "next";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./fields.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import Nav from "@/components/Nav";
import PageTransition from "@/components/PageTransition";
import LangSync from "@/components/LangSync";
import SoundFx from "@/components/SoundFx";
import { FIELD_SLUGS } from "@/content/fields";
import { profile } from "@/content/site";
import { chapterLinks } from "@/content/stories";
import { NAME_VARIANTS, SITE_DESCRIPTION } from "@/lib/seo";
import { THEME_BG, THEME_SCRIPT } from "@/lib/theme-script";
import { body, display, mono } from "@/lib/fonts";

const SITE = "https://devmaheremad.com";
const HANDLE = "devmaheremad";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${profile.name} (${HANDLE}) — ${profile.role}`, template: `%s — ${profile.name}` },
  description: SITE_DESCRIPTION,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: SITE }],
  creator: profile.name,
  keywords: [profile.name, ...NAME_VARIANTS, profile.role, "React", "Next.js", "TypeScript", "Frontend Engineer", "Web Performance"],
  // Every page has an Arabic twin under /ar/; child pages set their own canonical and language alternates (lib/seo.tsx).
  alternates: { canonical: "/", languages: { en: "/", ar: "/ar/", "x-default": "/" } },
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description: profile.intro,
    type: "profile",
    firstName: profile.first,
    lastName: profile.last,
    username: HANDLE,
    url: "/",
    siteName: profile.name,
    locale: "en_US",
    alternateLocale: ["ar_AR"],
  },
  twitter: { card: "summary_large_image", creator: `@${HANDLE}` },
};

// Schema.org data so search engines know that "devmaheremad", this site and the profiles below are one person.
// Every fact here is already on the site and in the CV.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE}/#person`,
      name: profile.name,
      givenName: profile.first,
      familyName: profile.last,
      alternateName: NAME_VARIANTS,
      jobTitle: profile.role,
      description: profile.intro,
      url: SITE,
      image: `https://github.com/${HANDLE}.png`,
      email: `mailto:${profile.email}`,
      address: { "@type": "PostalAddress", addressCountry: "PS" },
      knowsLanguage: ["ar", "en", "de"],
      alumniOf: { "@type": "CollegeOrUniversity", name: "Islamic University of Gaza", alternateName: "الجامعة الإسلامية بغزة" },
      subjectOf: { "@id": `${SITE}/ar/#profilepage` },
      // The names recruiters and AI assistants search for, in English and Arabic. Every one is the CV's title or field.
      hasOccupation: {
        "@type": "Occupation",
        name: profile.role,
        alternateName: [
          "Frontend Engineer",
          "Frontend Developer",
          "Senior Frontend Developer",
          "React Developer",
          "Next.js Developer",
          "TypeScript Developer",
          "خبير هندسة البرمجيات",
          "مطوّر واجهات أمامية",
          "مطوّر Frontend",
          "مطوّر React",
          "مطوّر Next.js",
        ],
        occupationalCategory: "15-1254.00 Web Developers",
        skills: "React, Next.js, TypeScript, JavaScript, Material UI, Tailwind CSS, Redux Toolkit, Zustand, REST APIs, Core Web Vitals, Lighthouse, accessibility (WCAG), SEO, React Testing Library",
      },
      knowsAbout: [
        "React", "Next.js", "TypeScript", "JavaScript", "Frontend architecture", "Web performance", "Core Web Vitals", "Accessibility",
        "Design systems", "SaaS platforms", "Multi-store e-commerce", "E-commerce storefronts", "Booking systems", "Ticket booking",
        "Dashboards", "REST API integration", "State management", "Frontend testing", "SEO",
        "منصات SaaS", "المتاجر الإلكترونية", "أنظمة الحجز", "تطوير الواجهات الأمامية",
      ],
      sameAs: profile.links.map((l) => l.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      name: profile.name,
      alternateName: NAME_VARIANTS,
      url: SITE,
      inLanguage: ["en", "ar"],
      publisher: { "@id": `${SITE}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}/#profilepage`,
      url: SITE,
      name: `${profile.name} — ${profile.role}`,
      mainEntity: { "@id": `${SITE}/#person` },
      isPartOf: { "@id": `${SITE}/#website` },
    },
  ],
};

// Dark is the default theme; the browser bar turns light only for a visitor who picked light (lib/theme.ts).
export const viewport: Viewport = { themeColor: THEME_BG.dark };

// The pages for businesses are opened from a WhatsApp message by people who came to see one thing: the loading screen plays
// its short version there from the first visit on (globals.css, .pl-quick).
const SHORT_LOADER = `if(/^\\/(ar\\/)?(business|${FIELD_SLUGS.join("|")})\\//.test(location.pathname))document.documentElement.classList.add("pl-quick")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The Arabic page's static HTML gets lang="ar" dir="rtl" after the build (scripts/flatten-segments.mjs); LangSync keeps it right on client navigation.
    // data-theme is set in <head> before the first paint, so it differs from the server HTML: suppressHydrationWarning.
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + SHORT_LOADER }} />
        {/* Without JavaScript the loading screen would never lift: hide it so the page itself shows. */}
        <noscript dangerouslySetInnerHTML={{ __html: "<style>[data-preloader]{display:none!important}</style>" }} />
      </head>
      <body>
        {profile.links.map((l) => (
          <link key={l.href} rel="me" href={l.href} />
        ))}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <Preloader />
        <Cursor />
        <Nav chapters={chapterLinks} />
        <PageTransition />
        <LangSync />
        <SoundFx />
        <SmoothScroll>{children}</SmoothScroll>
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}

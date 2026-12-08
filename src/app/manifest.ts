import type { MetadataRoute } from "next";
import { profile } from "@/content/site";
import { SITE_DESCRIPTION } from "@/lib/seo";
import { THEME_BG } from "@/lib/theme-script";

export const dynamic = "force-static";

// Web app manifest for the home-screen icon and the browser bar colour. A website, not an installable app: display
// "browser". The icons are the ones in src/app (icon.png 192x192, apple-icon.png 180x180, favicon.ico 48x48).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} — ${profile.role}`,
    short_name: profile.first,
    description: SITE_DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "browser",
    lang: "en",
    dir: "ltr",
    background_color: THEME_BG.dark,
    theme_color: THEME_BG.dark,
    icons: [
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
  };
}

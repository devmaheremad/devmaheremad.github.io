import { Inter_Tight, JetBrains_Mono, Syne } from "next/font/google";

// The Latin fonts, defined once (next/font: one definition per font) for the root layout and global-error.tsx, so
// both use the same files and the same CSS.
export const display = Syne({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });
export const body = Inter_Tight({ variable: "--font-body", subsets: ["latin"] });
export const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

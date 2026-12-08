"use client";

import dynamic from "next/dynamic";

// not-found.tsx sits in the root layout, so a static import of the 404 screen ships with every page. Through
// next/dynamic it is still prerendered into 404.html (ssr stays on), but its code loads only where it renders.
const NotFoundView = dynamic(() => import("@/components/NotFoundView"));

export default function LazyNotFoundView() {
  return <NotFoundView />;
}

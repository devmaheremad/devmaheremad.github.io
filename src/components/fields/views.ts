import type { FieldSlug } from "@/content/fields";

/** Where the camera stands on each screen of the story. Angles in radians; `near` 1 shows the whole scene. */
export type View = { turn: number; rise: number; near: number; open: number; y?: number };
/** `fit`: the width and height, in scene units, that must stay in the picture. */
type SceneViews = { fit: [number, number]; views: [View, View, View, View, View, View] };

/** How much of the world, in scene units, the stand-in film shows from top to bottom (4:3). The page scales the film by it,
 *  so the live scene takes over exactly where the film stood (FieldStage). */
export const filmHeight = (slug: FieldSlug) => Math.max(VIEWS[slug].fit[1] / 0.7, VIEWS[slug].fit[0] / 0.98);

const v = (turn: number, rise: number, near: number, open: number, y = 0): View => ({ turn, rise, near, open, y });

/** Which side the scene stands on, opposite the text: end, start, end, start, end, then the middle. While a chapter is read
 *  the camera is closer, so the scene stands a little further out, clear of the text. */
export const sideOf = (screen: number): number => (screen === 0 ? 1 : screen === 5 ? 0 : screen % 2 ? -1.14 : 1.14);

// Six screens each: the opening, four chapters, and the closing look at the whole scene.
export const VIEWS: Record<FieldSlug, SceneViews> = {
  restaurants: { fit: [8.2, 4.8], views: [v(0.45, 0.42, 1, 0), v(-0.5, 0.75, 0.72, 0.15, 0.2), v(0.9, 0.22, 0.66, 0.6, 0.5), v(-0.95, 0.35, 0.8, 1, 0.5), v(0.2, 1.05, 0.86, 0.3), v(0, 0.32, 1.24, 0)] },
  "fast-food": { fit: [6.2, 4.9], views: [v(0, 0.14, 1, 0), v(0.4, 0.3, 0.92, 1, 0.1), v(-0.5, 0.05, 0.7, 0.35, 0.1), v(0.3, 0.62, 0.86, 0.7, 0.2), v(-0.3, 0.1, 0.95, 1, 0.1), v(0, 0.2, 1.24, 0.1)] },
  cafes: { fit: [6.4, 4.8], views: [v(0, 0.2, 1, 0, 0.35), v(0.5, 0.78, 0.68, 0, 0.35), v(-0.6, 0.12, 0.74, 0.7, 0.4), v(0.4, 0.42, 0.95, 1, 0.3), v(-0.2, 0.95, 0.8, 0.4, 0.2), v(0, 0.3, 1.24, 0, 0.35)] },
  sweets: { fit: [6.2, 4.9], views: [v(0, 0.24, 1, 0, 0.1), v(0.5, 0.62, 0.72, 0.1, 0.4), v(-0.4, 0.2, 0.72, 1, 0.1), v(0.6, 0.36, 0.95, 0.6, 0.1), v(-0.3, 0.8, 0.85, 0, 0.2), v(0, 0.28, 1.24, 0.2, 0.1)] },
  clinics: { fit: [6, 6.3], views: [v(0, 0.08, 1, 0), v(0.6, 0.3, 0.7, 0.2, 0.3), v(-0.6, -0.12, 0.74, 0.7), v(0.5, 0.5, 0.85, 1), v(-0.3, 0.1, 0.62, 0.4, -0.4), v(0, 0.12, 1.24, 0.1)] },
  beauty: { fit: [6.4, 4.9], views: [v(0, 0.12, 1, 0, 0.1), v(0.5, 0.3, 0.7, 0.4, 0.3), v(-0.6, 0.1, 0.74, 1, 0.2), v(0.5, 0.5, 0.92, 0.6), v(-0.4, 0.22, 0.66, 0.2, 0.1), v(0, 0.16, 1.24, 0.2, 0.1)] },
  gyms: { fit: [7, 4.6], views: [v(0.2, 0.18, 1, 0), v(0.8, 0.3, 0.72, 0.3), v(-0.7, 0.1, 0.78, 1), v(0.4, 0.55, 0.9, 0.6), v(-1.05, 0.2, 0.68, 0), v(0, 0.2, 1.24, 0.1)] },
  hotels: { fit: [7.4, 5], views: [v(0.2, 0.42, 1, 0), v(0.9, 0.3, 0.66, 0.2, 0.2), v(-0.5, 0.62, 0.8, 0.5), v(-1.1, 0.24, 0.72, 0.8, 0.2), v(0.5, 0.85, 0.92, 1), v(0, 0.4, 1.24, 0.2)] },
  shops: { fit: [6.6, 4.9], views: [v(0, 0.24, 1, 0), v(0.6, 0.4, 0.74, 0.7, 0.2), v(-0.5, 0.14, 0.76, 1, 0.2), v(0.3, 0.6, 0.9, 0.5), v(-0.7, 0.26, 0.72, 0.2), v(0, 0.28, 1.24, 0.2)] },
};

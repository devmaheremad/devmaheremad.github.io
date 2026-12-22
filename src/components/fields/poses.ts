import { PHOTO_COUNT } from "@/lib/field-photos";

/** The screen, and the frame of a photo at full size, in px. */
export type Room = { W: number; H: number; w: number; h: number; tall: boolean };
/** Where a photo hangs on one screen of the story: px from its place in fields.css, degrees, share of the full size, and
 *  whether it is seen. x and the turns are written left to right; Arabic mirrors them. A higher `order` hangs in front. */
export type Pose = { x: number; y: number; turn: number; roll: number; size: number; o: 0 | 1; order: number };

/** Which side the large photo stands on, opposite the text: end, start, end, start, end, then the middle. */
export const sideOf = (screen: number): number => (screen >= 5 ? 0 : screen % 2 ? -1 : 1);

// Five screens with one large photo each, then the closing one with all five together. On each screen a photo has one of
// five roles, by how many screens it is away: 0 large, 1 and 2 the small cards that come next, 3 waiting, 4 just gone.
// The order of the roles is also the order of depth, so nothing jumps in front of anything while they trade places.
export function posesFor({ W, H, w, h, tall }: Room): Pose[][] {
  const main = tall ? 0 : W * 0.215;
  const small = (role: 1 | 2, side: number): Pose =>
    role === 1
      ? { x: side * (main + w * (tall ? 0.31 : 0.33)), y: h * (tall ? 0.36 : 0.31), turn: -side * 14, roll: side * 2.5, size: tall ? 0.36 : 0.35, o: 1, order: 1 }
      : { x: side * (main - w * 0.36), y: -h * (tall ? 0.36 : 0.42), turn: side * 10, roll: -side * 3, size: tall ? 0.29 : 0.27, o: 1, order: 2 };
  const arc = (n: number): Pose => {
    const k = n - (PHOTO_COUNT - 1) / 2;
    const far = Math.abs(k);
    if (tall) {
      // A phone is too narrow for five in a row: the middle one, and one at each of its corners.
      const row = n % 2 === (k < 0 ? 0 : 1) ? -1 : 1;
      return { x: Math.sign(k) * W * 0.31, y: far ? row * h * 0.29 : 0, turn: -Math.sign(k) * 12, roll: Math.sign(k) * row * 2, size: far ? 0.36 : 0.52, o: 1, order: far ? 0 : 1 };
    }
    const x = Math.sign(k) * [0, w * 0.45, w * 0.79][far];
    return { x, y: h * [0, 0.02, 0.07][far] - H * 0.14, turn: -k * 13, roll: k * 1.5, size: [0.5, 0.38, 0.29][far], o: 1, order: 4 - far };
  };
  const screens = Array.from({ length: PHOTO_COUNT }, (_, s) =>
    Array.from({ length: PHOTO_COUNT }, (_, n): Pose => {
      const role = (n - s + PHOTO_COUNT) % PHOTO_COUNT;
      const side = sideOf(s);
      if (role === 0) return { x: side * main, y: 0, turn: -side * 8, roll: 0, size: 1, o: 1, order: 0 };
      if (role === 1 || role === 2) return small(role, side);
      // Waiting where it will appear, small and unseen.
      if (role === 3) return { ...(s === PHOTO_COUNT - 1 ? arc(n) : small(2, sideOf(s + 1))), size: 0.12, o: 0, order: 3 };
      // Gone past the reader, on the side it stood on.
      return { x: -side * (W * 0.62 + w * 0.8), y: -h * 0.08, turn: side * 38, roll: -side * 4, size: 1.35, o: 0, order: 4 };
    }),
  );
  return [...screens, Array.from({ length: PHOTO_COUNT }, (_, n) => arc(n))];
}

import { PHOTO_COUNT } from "@/lib/field-photos";

/** The screen, and the frame of a photo at full size, in px: `level` is how far the photos' place is below the middle of
 *  the screen, `eye` the reader's distance (perspective), `floor` where the text of the closing screen begins. */
export type Room = { W: number; H: number; w: number; h: number; tall: boolean; level: number; eye: number; floor: number };
/** The path the photos circle on, for one screen of the story, in px from their place in fields.css: its middle, how far
 *  it reaches sideways, up behind and down in front, and its depth. `steep` is how short the way from behind to the front
 *  is, `card` and `big` are the sizes of a photo on the path and of the one in the middle, as shares of the frame.
 *  Written left to right; Arabic mirrors it. */
export type Orbit = { x: number; y: number; across: number; up: number; down: number; deep: number; steep: number; card: number; big: number };

/** Which side the large photo stands on, opposite the text: end, start, end, start, end, then the middle. */
export const sideOf = (screen: number): number => (screen >= PHOTO_COUNT ? 0 : screen % 2 ? -1 : 1);

// Five screens with one large photo in the middle of the path, then the closing one: no photo in the middle, and all
// five on a wide ring. The path leaves the side of the text free, and on a phone the text below it.
export function orbitsFor({ W, H, w, h, tall, level, eye, floor }: Room): Orbit[] {
  const round = (side: number): Orbit =>
    tall
      ? { x: 0, y: 0, across: w * 0.56, up: h * 0.43, down: h * 0.35, deep: w * 0.42, steep: 5, card: 0.25, big: 0.8 }
      : { x: side * W * 0.264, y: 0, across: w * 0.56, up: h * 0.5, down: h * 0.36, deep: w * 0.36, steep: 5, card: 0.21, big: 0.81 };
  // On a wide screen the closing ring stands right above its text, however low the screen is.
  const deep = W * 0.24;
  const closer = eye / (eye - deep);
  const card = Math.min(0.4, ((floor - 100) * 0.78) / (h * closer));
  const wide: Orbit = tall
    ? { x: 0, y: 0, across: W * 0.33, up: h * 0.2, down: h * 0.2, deep: w * 0.5, steep: 0.6, card: 0.38, big: 0.38 }
    : { x: 0, y: (floor - 32 - H / 2) / closer - h * (card / 2 + 0.12) - level, across: W * 0.33, up: h * 0.12, down: h * 0.1, deep, steep: 0.6, card, big: card };
  return [...Array.from({ length: PHOTO_COUNT }, (_, s) => round(sideOf(s))), wide];
}

/** One photo in the room: px, degrees, and its share of the full size. `rank` says which photo is drawn over which: the
 *  cards behind, then the photo in the middle (or the two that trade places), then the cards in front. */
export type Place = { x: number; y: number; z: number; turn: number; size: number; rank: number };

/** Where photo `n` is. `cam` is the place on the story (0 to 5), `spin` how far the ring has turned, in radians. */
export function placeOf(n: number, cam: number, spin: number, o: Orbit): Place {
  const angle = (n / PHOTO_COUNT) * Math.PI * 2 + spin;
  const side = Math.sin(angle);
  const front = Math.cos(angle);
  // 1 in the middle, 0 on the path.
  const mid = Math.max(0, 1 - Math.abs(cam - n));
  const out = 1 - mid;
  // Two photos trade places like a revolving door: halfway they stand side by side, the new one on the side they move to.
  const next = Math.min(PHOTO_COUNT - 1, Math.floor(cam) + 1);
  const door = cam < PHOTO_COUNT - 1 ? 4 * mid * out * (n > cam ? 1 : -1) * sideOf(next) : 0;
  // Around a large photo a card comes from behind to the front in a short stretch at the side, where it is clear of it.
  // `across` is as wide as that takes.
  const depth = (Math.tanh(front * o.steep) / Math.tanh(o.steep)) * out;
  return {
    x: (side * out * out + door * 0.95) * o.across,
    y: ((o.down - o.up) / 2 + (front * (o.down + o.up)) / 2) * out * out,
    z: depth * o.deep,
    turn: side * 24 * out,
    size: o.card + (o.big - o.card) * mid,
    rank: mid > 0.002 ? depth * 0.5 : Math.sign(depth) + depth,
  };
}

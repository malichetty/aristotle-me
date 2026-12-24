// The film is recorded once from the 3D scene (scripts/record-film.mjs), so it can start before any 3D is there.
// Five shots, for five shapes of screen. w and h: the screen it was framed for. l, r, a, b: how far the picture reaches
// left, right, above and below the middle of the head, in units of which `far` (opening.js) fill the screen's height; px: that unit in video pixels.
export const SHOTS = {
  long: { w: 420, h: 796, l: 3.4, r: 3.4, a: 7.9, b: 6.9, px: 132 },
  phone: { w: 393, h: 660, l: 4.6, r: 4.6, a: 8, b: 6.3, px: 105 },
  tablet: { w: 820, h: 1170, l: 5.7, r: 5.7, a: 8.8, b: 6.9, px: 130 },
  square: { w: 1100, h: 950, l: 9.4, r: 9.4, a: 8.8, b: 6.9, px: 105 },
  wide: { w: 1600, h: 900, l: 16.2, r: 7.8, a: 4.5, b: 4.5, px: 128 },
};
// index.astro prints these functions into the page, so they can't use anything from outside itself.
export function shot(at, W, H) {
  if (!at.tall) return 'wide';
  const wide = W / H;
  if (wide > (at.low ? 0.74 : 0.9)) return 'square';
  return at.low ? (wide <= 0.64 ? 'phone' : 'tablet') : wide < 0.58 ? 'long' : 'tablet';
}
/* where the picture goes, in pixels: his head stands where the 3D will put it. A screen no shot was made for: larger, until it
   is covered. Printed into the page as well */
export function cover(at, W, H, { l, r, a, b }) {
  const x = W * at.x,
    y = H * (0.5 + at.down),
    s = Math.max(H / at.far, x / l, (W - x) / r, y / a, (H - y) / b);
  return { left: x - l * s, top: y - a * s, width: (l + r) * s, height: (a + b) * s };
}

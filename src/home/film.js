// The film is recorded once from the 3D scene (scripts/record-film.mjs), so it can start before any 3D is there.
// Five shots, for five shapes of screen. w and h: the screen it was framed for. l, r, a, b: how far the picture reaches
// left, right, above and below the middle of the head, in the unit --s; px: that unit in video pixels.
export const SHOTS = {
  long: { w: 420, h: 796, l: 2.9, r: 2.9, a: 6.3, b: 5.8, px: 155 },
  phone: { w: 393, h: 660, l: 4.3, r: 4.3, a: 7.5, b: 6.2, px: 105 },
  tablet: { w: 820, h: 1170, l: 5.5, r: 5.5, a: 8.1, b: 6.7, px: 130 },
  square: { w: 1100, h: 950, l: 8.9, r: 8.9, a: 8.2, b: 6.8, px: 105 },
  wide: { w: 1600, h: 900, l: 16.2, r: 7.8, a: 4.5, b: 4.5, px: 128 },
};
// index.astro prints this function into the page, so it can't use anything from outside itself.
export function shot(at, W, H) {
  if (!at.tall) return 'wide';
  const wide = W / H;
  if (wide > (at.low ? 0.74 : 0.9)) return 'square';
  return at.low ? (wide <= 0.64 ? 'phone' : 'tablet') : wide < 0.58 ? 'long' : 'tablet';
}

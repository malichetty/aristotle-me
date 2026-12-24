// Where the statue stands before anything moves. The page places its still picture with this before
// the 3D has loaded, and the camera starts from the same numbers, so the change-over can't be seen.
// index.astro also prints this function into the page, so it can't use anything from outside itself.
export function opening(W, H) {
  const wide = W / H,
    tall = wide <= 1.2,
    low = tall && H < 740,
    k = Math.max(0, Math.min(1, (wide - 0.52) / 0.24));
  return {
    tall,
    low,
    /* the middle of the statue, as a share of the width, and how far below the middle he sits, as a share of the height */
    x: tall ? 0.5 : Math.max(0.66, Math.min(0.72, 0.7 - 0.02 * (wide - 1.6))),
    down: tall ? (low ? 0.06 : 0.045) : 0,
    /* how far away the camera is */
    far: tall ? Math.max(low ? 12.6 : 9.6, 6.4 / wide) * (1 + 0.24 * k * k * (3 - 2 * k)) : 8.9,
  };
}

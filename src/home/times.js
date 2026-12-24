// The film's clock, in seconds: when the brain leaves and lands, the sunglasses go on, go up, he winks, and it is over.
export const FA = 2.05,
  FB = 4.15,
  ON = 6.42,
  UP = 7.55,
  WK = 8.02,
  END = 9.25;
export const EZ = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x * x * x * (x * (6 * x - 15) + 10);
};
/* how far the brain has flown: 0 the statue, 1 Aris */
export const flown = (t) => EZ((t - FA - 0.12) / (FB - FA - 0.12));

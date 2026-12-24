// The story's clock, t, in seconds: when the brain leaves and lands, the sunglasses go on, go up, he winks, and it is over.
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
/* The story isn't told at one speed: slower where a visitor has to see what happens (the statue opens, the brain flies, his
   head closes), as it was made from the sunglasses on. [t, speed], with soft changes between them. After a change here:
   record the film again */
const PACE = [
  [0, 0.6],
  [1.75, 0.6],
  [FA, 0.78],
  [3.95, 0.78],
  [4.3, 0.66],
  [6.05, 0.66],
  [ON, 1],
  [END, 1],
];
const pace = (t) => {
  const i = PACE.findIndex(([at]) => t <= at);
  if (i < 1) return i ? 1 : PACE[0][1];
  const [a, x] = PACE[i - 1],
    [b, y] = PACE[i],
    k = (t - a) / (b - a);
  return x + (y - x) * k * k * (3 - 2 * k);
};
/* t for every picture of the film, a 60th of a second apart */
const told = [0];
while (told.at(-1) < END) told.push(Math.min(END, told.at(-1) + pace(told.at(-1)) / 60));
/* the film's last picture */
export const LAST = told.length - 1;
/* seconds into the film -> t */
export const story = (s) => {
  const i = Math.max(0, Math.min(LAST, s * 60)),
    k = Math.floor(i);
  return k == LAST ? END : told[k] + (told[k + 1] - told[k]) * (i - k);
};

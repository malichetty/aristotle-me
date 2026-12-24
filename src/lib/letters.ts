/* Words cut into letters, so each can come in on its own (Built.astro, home/Letters.astro). The space the font puts between
   two letters is lost when each stands alone: these pairs get it back, in em. Measured in Bricolage Grotesque at 800. */
const pairs: Record<string, number> = {
  Wr: -0.015, se: 0.006, ee: 0.006, 'k,': 0.01, Yo: -0.07, 'e?': -0.012, 'e.': 0.008, '’m': -0.011, 's.': 0.011, rt: 0.016,
};
export const cut = (word: string) =>
  [...word].map((letter, i) => ({ letter, gap: pairs[(word[i - 1] ?? '') + letter] ?? 0 }));

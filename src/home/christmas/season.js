// When it is Christmas on the homepage, by the visitor's own clock: snow from December 1 to January 6, Santa until December 26.
// Both leave and come back by themselves.
const month = (d) => d.getMonth() + 1;
export const snowing = (d = new Date()) => month(d) == 12 || (month(d) == 1 && d.getDate() <= 6);
export const flying = (d = new Date()) => month(d) == 12 && d.getDate() <= 26;

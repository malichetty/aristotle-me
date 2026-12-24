// Snow over the whole homepage, under the words. Every flake is a small element that CSS lets fall (snow.css), so it keeps
// falling smoothly while the page is busy building the live Aris.
import './snow.css';
import { opening } from '../opening.js';
const root = document.createElement('div');
root.className = 'snow';
root.setAttribute('aria-hidden', 'true');
const between = (a, b) => a + (b - a) * Math.random();
/* how far down a flake at x falls, in px. Only the near ones pass before him: the others go behind his hair, which stands where
   opening.js puts it. A small one before his face looks like a spot on it */
const depth = (x, near) => {
  const at = opening(innerWidth, innerHeight),
    unit = innerHeight / at.far,
    side = Math.abs((x - innerWidth * at.x) / unit - 0.25) / 2.35;
  if (near || side > 1) return innerHeight + 30;
  const [base, hair] = at.tall ? [0.5, 2.1] : [0.8, 2.5];
  return innerHeight * (0.5 + at.down) - unit * (base + hair * Math.sqrt(1 - side * side));
};
const snow = () => {
  root.replaceChildren();
  const wide = Math.min(1, Math.max(0, (innerWidth - 390) / 1000));
  /* how many on a phone, how many more on a wide screen, size in px, seconds to fall, sway in px, how solid */
  for (const [name, few, more, size, time, sway, solid] of [
    ['far', 26, 44, [2.5, 4.5], [13, 19], [8, 18], [0.55, 0.85]],
    ['mid', 17, 25, [5, 8], [9, 13], [12, 26], [0.75, 0.95]],
    ['near', 6, 7, [12, 22], [6, 8.5], [24, 60], [0.5, 0.75]],
  ]) {
    const layer = document.createElement('div'),
      n = few + Math.round(more * wide);
    layer.className = name;
    for (let i = 0; i < n; i++) {
      /* spread evenly, then moved a little: chance alone leaves holes */
      const flake = document.createElement('i'),
        x = ((i + between(0.1, 0.9)) / n) * innerWidth,
        down = depth(x, name == 'near');
      /* a short way down holds fewer, or it snows harder over his head than beside it */
      if (Math.random() > (1.35 * down) / innerHeight) continue;
      const fall = (between(...time) * down) / innerHeight,
        drift = between(2.6, 4.6);
      /* it is snowing already, so each one starts on its way */
      for (const [k, v] of Object.entries({
        left: `${x.toFixed(0)}px`,
        '--size': `${between(...size).toFixed(1)}px`,
        '--sway': `${between(...sway).toFixed(0)}px`,
        '--solid': between(...solid).toFixed(2),
        '--down': `${down.toFixed(0)}px`,
        'animation-duration': `${fall.toFixed(2)}s, ${drift.toFixed(2)}s`,
        'animation-delay': `${(-fall * Math.random()).toFixed(2)}s, ${(-2 * drift * Math.random()).toFixed(2)}s`,
      }))
        flake.style.setProperty(k, v);
      layer.append(flake);
    }
    root.append(layer);
  }
};
snow();
document.querySelector('.films').after(root);
/* a turned phone or another window. Not a phone's address bar, which changes the height a little */
let was = [innerWidth, innerHeight];
addEventListener('resize', () => {
  if (innerWidth == was[0] && Math.abs(innerHeight - was[1]) < 150) return;
  was = [innerWidth, innerHeight];
  snow();
});

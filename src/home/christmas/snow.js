// Snow over the whole homepage, under the words. Every flake is a small element that CSS lets fall (snow.css), so it keeps
// falling smoothly while the page is busy building the live Aris.
import './snow.css';
import { opening } from '../opening.js';
const root = document.createElement('div');
root.className = 'snow';
root.setAttribute('aria-hidden', 'true');
const between = (a, b) => a + (b - a) * Math.random();
/* one arm of each flake, pointing up from the middle, drawn six times. The small ones are plain and thick, or nothing is left of them */
const SMALL = ['M0 0V-44M-14-39 0-25 14-39', 'M0 0V-44M-13-26 0-14 13-26', 'M0 0V-40M-9-44 0-34 9-44'],
  LARGE = [
    'M0 0V-46M-9-46 0-37 9-46M-13-36 0-24 13-36M-8-20 0-13 8-20',
    'M0 0V-45M-10-41 0-31 10-41M0-18 10.4-12M-8-29 0-22 8-29',
    'M0 0V-32M0-32 6-39 0-47-6-39ZM-14-29 0-17 14-29',
  ];
[...SMALL, ...LARGE].forEach((arm, i) => {
  const six = [0, 60, 120, 180, 240, 300].map((a) => `<path d="${arm}" transform="rotate(${a})"/>`).join('');
  root.style.setProperty(
    `--flake-${i}`,
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100"><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="${i < SMALL.length ? 8.5 : 4.6}">${six}</g></svg>`)}")`,
  );
});
/* how far down a flake falls, in px: x is where its middle lands, strays how far it reaches to each side, and the wind brings it
   from the left. In front of him they go behind his hair, which stands where opening.js puts it: nothing crosses his face */
const depth = (x, strays, blown) => {
  const at = opening(innerWidth, innerHeight),
    unit = innerHeight / at.far,
    off = x - innerWidth * at.x - 0.25 * unit,
    side = Math.max(0, Math.abs(off) - strays - (off > 0 ? blown : 0)) / unit / 2.35;
  if (side > 1) return innerHeight + 40;
  const [base, hair] = at.tall ? [0.5, 2.1] : [0.8, 2.5];
  return innerHeight * (0.5 + at.down) - unit * (base + hair * Math.sqrt(1 - side * side));
};
const snow = () => {
  root.replaceChildren();
  const roomy = Math.min(1, Math.max(0, (innerWidth - 390) / 1000));
  /* how many on a phone, how many more on a wide screen, size in px, seconds to fall, sway in px, how solid, how far the wind
     takes them as a share of the way down, and which shapes */
  for (const [name, few, more, size, time, sway, solid, wind, shapes] of [
    ['far', 30, 50, [2, 4], [14, 21], [8, 18], [0.5, 0.85], 0.03, []],
    ['mid', 20, 30, [8, 14], [10, 15], [10, 24], [0.75, 0.95], 0.05, [0, 1, 2]],
    ['near', 7, 9, [18, 30], [7, 10], [16, 40], [0.7, 0.9], 0.08, [3, 4, 5]],
  ]) {
    const layer = document.createElement('div'),
      n = few + Math.round(more * roomy),
      blows = wind * innerHeight;
    layer.className = name;
    for (let i = 0; i < n; i++) {
      /* spread evenly, then moved a little: chance alone leaves holes */
      const flake = document.createElement('i'),
        x = ((i + between(0.1, 0.9)) / n) * (innerWidth + blows),
        swing = between(...sway),
        wide = between(...size),
        down = depth(x + wide / 2, swing + wide / 2, 0.75 * blows);
      /* a short way down holds fewer, or it snows harder over his head than beside it */
      if (Math.random() > (1.35 * down) / innerHeight) continue;
      const fall = (between(...time) * down) / innerHeight,
        drift = between(2.6, 4.6),
        turned = between(0, 360),
        turn = between(25, 80) * (Math.random() < 0.5 ? -1 : 1);
      /* it is snowing already, so each one starts on its way */
      for (const [k, v] of Object.entries({
        left: `${(x - wind * down).toFixed(0)}px`,
        '--size': `${wide.toFixed(1)}px`,
        '--sway': `${swing.toFixed(0)}px`,
        '--solid': between(...solid).toFixed(2),
        '--down': `${down.toFixed(0)}px`,
        '--wind': `${(wind * down).toFixed(0)}px`,
        '--tilt': `${between(0, 35).toFixed(0)}deg`,
        '--from': `${turned.toFixed(0)}deg`,
        '--to': `${(turned + turn).toFixed(0)}deg`,
        ...(shapes.length && { 'background-image': `var(--flake-${shapes[i % shapes.length]})` }),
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

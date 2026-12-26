// The homepage: the film starts at once, with the sound button. When it is over, the live 3D is built behind its last
// picture and takes over without a cut: he follows the cursor, reacts to the links and winks when pressed.
import { FA, FB, ON, UP, WK, END, flown, story } from './times.js';
import { makeSound } from './sound.js';
import { opening } from './opening.js';
import { SHOTS, cover, shot } from './film.js';
import { snowing } from './christmas/season.js';
import headURL from './data/head.bin?url';
import hairURL from './data/hair.bin?url';
import statueURL from './data/statue.bin?url';
const root = document.documentElement,
  film = document.querySelector('.film'),
  btn = document.querySelector('.sound'),
  skip = document.querySelector('.skip'),
  after = (s) => new Promise((go) => setTimeout(go, s * 1000)),
  on = (...names) => root.classList.add(...names),
  off = (...names) => root.classList.remove(...names);
if (window.film) window.film.begun = true; /* for index.astro. No film with motion off */
let snd,
  real = null /* the live 3D, once it is there */,
  lost = false,
  over = false /* the film is */,
  cutting = false,
  reading = false /* the first words are coming in: the film waits for them */,
  pressed = false,
  hold = false,
  plain = false /* the format every browser plays */,
  left = 8 /* seconds of patience until the film shows */,
  patience = 0 /* the clock that counts them: one at a time */,
  woken = -9e9 /* when a press last started the film */,
  stuck = 0 /* seconds the film has stood still */,
  words /* settles when the first words have been read */,
  last = 0;
/* where the cursor is (px, py) and where he looks, a little behind it (x, y) */
const look = { px: 0, py: 0, x: 0, y: 0, seen: -9e9, live: 0 };
/* who has seen the end gets it at once when they come back from another page (index.astro) */
const remember = () => {
  try {
    sessionStorage.seen = 1;
  } catch {} /* storage can be blocked */
};
/* no film or no 3D card: the finished picture */
const picture = () => {
  lost = true;
  snd?.mute();
  film.pause();
  off('live', 'ready', 'real', 'hold', 'me', 'run', 'rest', 'cut', 'was');
  remember();
  root.style.setProperty('--mx', 0);
  root.style.setProperty('--my', 0);
  document.querySelector('.stage')?.remove();
};
/* ---------- the film ---------- */
/* where the story is, not the film's own seconds (times.js) */
const now = () => (over ? END : story(film.currentTime));
const which = () => shot(opening(innerWidth, innerHeight), innerWidth, innerHeight);
const place = () => {
  const at = cover(opening(innerWidth, innerHeight), innerWidth, innerHeight, SHOTS[film.dataset.shot]);
  for (const k in at) film.style[k] = `${at[k]}px`;
};
/* The whole file is fetched and then played: iPhones only play a link when the server sends files in pieces, and ours doesn't */
const put = async (name, got) => {
  const data = await (got ?? window.film.get(name, plain)),
    old = film.src;
  film.dataset.shot = name;
  place();
  film.src = URL.createObjectURL(new Blob([data], { type: 'video/mp4' }));
  if (old) URL.revokeObjectURL(old);
};
const play = async () => {
  if (lost || document.hidden) return;
  try {
    await film.play();
  } catch (e) {
    /* paused again before it began, by a page that got hidden: it goes on when the page is back */
    if (e.name != 'AbortError') throw e;
  }
};
/* refused (an iPhone saving power does that): a press starts it, or soon the finished picture comes */
const go = () =>
  play().then(
    () => {},
    (e) => {
      if (e.name == 'NotAllowedError') left = Math.min(left, 3);
    },
  );
/* a press before the film may start: remembered by the browser, so that it doesn't refuse the film then */
const allow = () => {
  film.play().catch(() => {});
  film.pause();
};
/* first the words, whole, and a moment to read them. Only then does the statue come apart */
const read = async () => {
  reading = true;
  /* opened in another tab: the moment begins when somebody looks */
  if (document.hidden) await new Promise((go) => document.addEventListener('visibilitychange', go, { once: true }));
  const letters = document.querySelector('.him').getAnimations?.({ subtree: true }) ?? [];
  await Promise.race([Promise.allSettled(letters.map((a) => a.finished)), after(2.5)]);
  await after(0.6);
  reading = false;
};
/* ---------- the live 3D ---------- */
let asked = null;
const shapes = {};
const fetchShapes = () => {
  for (const [k, url] of Object.entries({ head: headURL, hair: hairURL, statue: statueURL }))
    (shapes[k] ??= fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.arrayBuffer();
    })).catch(() => {}); /* main.js finds out */
};
const wake = () => {
  if (!window.WebGL2RenderingContext) return;
  fetchShapes();
  asked ??= import('./main.js')
    .then((m) => m.live({ snd, shapes, look, picture }))
    .then((r) => (real = r))
    .catch((e) => console.error(e)); /* the last picture of the film stays */
};
/* ---------- time ---------- */
const frame = (ts) => {
  if (lost) return;
  const raw = (ts - (last || ts - 16)) / 1000,
    dt = Math.min(0.034, raw),
    t = now();
  last = ts;
  look.x += (look.px - look.x) * (1 - Math.exp(-dt * 5));
  look.y += (look.py - look.y) * (1 - Math.exp(-dt * 5));
  root.style.setProperty('--mx', look.x.toFixed(3));
  root.style.setProperty('--my', look.y.toFixed(3));
  /* the film is here but stands still, stopped by something outside the page: nobody waits for the links longer than this.
     A film that is still on its way has its own limit, in start() */
  stuck = film.src && film.paused && !over && !cutting && !reading ? stuck + Math.min(raw, 1) : 0;
  if (stuck > 3) on('back');
  if (!cutting) {
    /* the sound button is big until the brain leaves */
    const h = t < 1.6 && snd.waiting;
    if (h != hold) root.classList.toggle('hold', (hold = h));
    const me = flown(t) > 0.3;
    if (me != root.classList.contains('me')) root.classList.toggle('me', me);
    /* there is something to skip, from the first words on: a film that is slow to come or refused is skipped too */
    const run = !over && t <= WK + 0.75;
    if (run != root.classList.contains('run')) root.classList.toggle('run', run);
    /* after the wink the second headline makes way for the one that stays, and the links follow it */
    if (t > WK + 0.75 && !root.classList.contains('rest')) {
      on('rest');
      remember();
    }
    if (over) {
      if (real) {
        real.frame(ts, dt, raw);
        if (!root.classList.contains('real')) on('real');
      } else snd.at(END);
    } else {
      if (t > 6 && film.playbackRate != 1) film.playbackRate = 1;
      if (t > 0 || reading) snd.at(t);
    }
  }
  requestAnimationFrame(frame);
};
let turn = 0;
const seek = (s) =>
  Promise.race([
    new Promise((go) => {
      film.addEventListener('seeked', go, { once: true });
      film.currentTime = s;
    }),
    after(0.5),
  ]);
/* Enough seen: the end at once, as for somebody back from another page ("was"): the film's last picture as a still, the last
   words and the links, then the live 3D over it. The film itself is left where it is: seeking it to its end failed whenever
   it was broken, being fetched again (retry) or slow to show the frame */
const leap = async () => {
  if (over || cutting || lost) return;
  const id = ++turn;
  cutting = true;
  on('cut');
  const end = new Image();
  end.src = window.film.url.last;
  await Promise.all([after(0.26), Promise.race([end.decode().catch(() => {}), after(1.5)])]);
  if (id != turn || lost) return;
  film.pause();
  over = true;
  cutting = false;
  snd.leap(END);
  on('was', 'me', 'rest', 'back');
  off('cut');
  remember();
  wake();
};
const again = async () => {
  /* back from another page there is no film yet: it goes like a first visit from here */
  if (!film.dataset.shot)
    return begin().catch((e) => {
      console.error(e);
      picture();
    });
  const id = ++turn,
    name = which();
  cutting = true;
  /* the phone was turned since: the shot for it, if it is quick. The old one covers the screen too */
  /* a film that broke and was skipped while it was fetched again can't play: a fresh copy, or the finished picture */
  const broken = !!film.error,
    other =
      (name != film.dataset.shot || broken) &&
      (await Promise.race([window.film.get(name, plain), after(1.5)]).catch(() => null));
  if (id != turn || lost) return;
  if (broken && !other) return picture();
  on('cut');
  await after(0.26);
  try {
    if (other) await put(name, other);
    if (id != turn || lost) return;
    film.pause();
    film.playbackRate = 1;
    await seek(0);
    if (id != turn || lost) return;
    over = false;
    snd.rewind();
    real?.straight();
    off('was', 'real', 'rest', 'back', 'me', 'cut');
    if (document.querySelector('nav').contains(document.activeElement)) on('back');
    cutting = false;
    await (words = read());
    if (id == turn) await play();
  } catch (e) {
    console.error(e);
    if (id == turn) picture();
  }
};
/* ---------- presses ---------- */
/* a press for something else: a link, the button, finding the way with the keyboard */
const other = (e) =>
  e.target.closest?.('a,button') ||
  e.metaKey ||
  e.ctrlKey ||
  e.altKey ||
  e.repeat ||
  e.key == 'Tab' ||
  e.key == 'Shift';
/* half a second in still counts as the start, so a double click on the button doesn't rush the film */
const early = () => cutting || now() < 0.5;
/* a tap while it plays: faster. A tap on me at the end: another wink */
const poke = () => {
  if (early() || (film.paused && !over)) return;
  if (over) real?.wink();
  else if (now() < 6) film.playbackRate = 4;
};
const keep = (v) => {
  try {
    localStorage.sound = v;
  } catch {} /* storage can be blocked */
};
const muted = () => {
  try {
    return localStorage.sound == 'off';
  } catch {}
};
const start = async () => {
  /* sound: on unless the visitor muted it last time. Back from another page nothing plays, so the button offers the film */
  snd = makeSound({ FA, FB, ON, UP, WK }, (is) => {
    btn.classList.toggle('on', is);
    btn.lastElementChild.textContent = is ? 'Mute' : 'Play with sound';
  });
  if (!muted() && !root.classList.contains('was')) snd.ask();
  btn.addEventListener('click', () => {
    pressed = true;
    keep(snd.on ? 'off' : 'on');
    const was = snd.on;
    if (was) snd.mute();
    else snd.ask();
    if (film.paused && !cutting && !over && (reading || !film.src)) allow();
    else if (was) return;
    else if (now() > 0) again();
    else {
      left = 8;
      go();
    }
  });
  skip.addEventListener('click', leap);
  /* a finger only counts for the browser when it lifts */
  for (const n of ['pointerdown', 'pointerup', 'keydown'])
    addEventListener(n, (e) => {
      if (other(e)) return;
      snd.press();
      if (!film.paused || cutting || over) return;
      if (reading || !film.src) return allow();
      /* it was refused, or a phone call stopped it */
      woken = performance.now();
      left = 8;
      go();
    });
  /* while the page is still silent, the first press is for the sound. The ones after it are for the film */
  const press = (e) => {
    if (other(e)) return;
    if ((pressed || !snd.waiting || over) && performance.now() - woken > 700) poke();
    pressed = true;
  };
  addEventListener('pointerdown', press);
  addEventListener('keydown', press);
  const nav = document.querySelector('nav');
  nav.addEventListener('focusin', () => on('back'));
  if (nav.contains(document.activeElement)) on('back');
  /* a scroll that began before the film doesn't rush it either */
  let rolled = 0,
    calm = false;
  addEventListener(
    'wheel',
    () => {
      const at = performance.now();
      if (early()) calm = true;
      else if (at - rolled > 200) calm = false;
      rolled = at;
      if (!over && !calm) poke();
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    (e) => {
      look.seen = look.live = performance.now();
      look.px = (e.clientX / innerWidth) * 2 - 1 - (opening(innerWidth, innerHeight).tall ? 0 : 0.36);
      look.py = -((e.clientY / innerHeight) * 2 - 1);
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    look.px = look.py = 0;
  });
  addEventListener('resize', () => film.dataset.shot && place());
  document.addEventListener('visibilitychange', () => {
    last = 0;
    snd.away(document.hidden);
    if (over || cutting || reading) return;
    if (document.hidden) film.pause();
    else if (film.src) go();
  });
  film.addEventListener('playing', () => reading || on('ready'));
  film.addEventListener('ended', () => {
    if (over || cutting) return; /* skipped or replayed meanwhile: that ending is the one that counts */
    over = true;
    snd.at(END);
    wake();
  });
  requestAnimationFrame(frame);
  if (snowing()) import('./christmas/snow.js').catch(() => {}); /* the page is whole without it */
  film.addEventListener('error', () => {
    /* skipped: nothing to do now, but Play with sound fetches the format every browser plays */
    if (over) plain = true;
    else if (!lost) retry().catch(fail);
  });
  if (!root.classList.contains('was')) return begin();
  over = true;
  wake();
};
/* the film failed: the finished picture, unless it was skipped (or is being skipped) and its end already stands there */
const fail = () => over || cutting || picture();
/* a file that doesn't come or can't be played: once more, in the format every browser plays. Two that wait on the same
   file (a Skip and a replay while it comes) share the one attempt */
let retrying = null;
const retry = () =>
  (retrying ??= (async () => {
    if (plain) return fail();
    plain = true;
    const name = film.dataset.shot || window.film.name,
      got = await window.film.get(name, plain);
    /* skipped meanwhile: kept for Play with sound, which would otherwise wait on the file that failed */
    if (over && name == window.film.name) window.film.got = Promise.resolve(got);
    if (over || lost) return;
    await put(name, got);
    await words;
    if (!over) await go();
  })().finally(() => (retrying = null)));
const begin = async () => {
  if (over) {
    allow();
    cutting = true;
    film.dataset.shot = window.film.name = which();
    /* the statue is there before the curtain opens */
    const statue = new Image();
    statue.src = window.film.url.first;
    await Promise.race([statue.decode().catch(() => {}), after(1.5)]);
    on('cut');
    await after(0.26);
    if (lost) return;
    over = cutting = false;
    snd.rewind();
    real?.straight();
    off('was', 'real', 'rest', 'back', 'me', 'cut');
    if (document.querySelector('nav').contains(document.activeElement)) on('back');
  }
  /* still no film after 8 seconds of looking at the page: don't leave the visitor waiting */
  left = 8;
  clearInterval(patience);
  const id = (patience = setInterval(() => {
    if (lost || over || root.classList.contains('ready')) clearInterval(id); /* skipped meanwhile: the end stays */
    else if (!document.hidden && !--left) fail();
  }, 1000));
  words = read();
  await put(window.film.name, window.film.got).catch(retry);
  await words;
  if (!over) await go(); /* skipped while it came: it stays still under the end */
  fetchShapes();
};
if (import.meta.env.DEV && location.search == '?film')
  import('./main.js').then((m) => m.live({ snd: null, shapes, look, picture }), fetchShapes());
else if (root.classList.contains('live'))
  start().catch((e) => {
    console.error(e);
    fail();
  });

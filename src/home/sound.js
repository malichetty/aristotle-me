// every sound is made here, no files: stone, whoosh, pops, clicks, a bell on the wink and a small beat that drops when the sunglasses land
// Sound is wanted from the start, but browsers keep a page silent until the visitor presses something. `turned` hears when it really goes on or off.
export function makeSound({ FA, FB, ON, UP, WK }, turned) {
  let c = null,
    out,
    mus,
    lp,
    nz,
    want = false,
    on = false,
    joined = false,
    nap = 0,
    last = 0,
    timer = 0,
    step = 0,
    next = 0,
    drop = false,
    mt = 0;
  const BPM = 98,
    S16 = 60 / BPM / 4;
  const LOUD = 1.25;
  const boot = () => {
    c = new (window.AudioContext || window.webkitAudioContext)();
    c.onstatechange = started;
    out = c.createGain();
    const cp = c.createDynamicsCompressor();
    cp.threshold.value = -14;
    cp.ratio.value = 5;
    cp.attack.value = 0.003;
    cp.release.value = 0.16;
    out.connect(cp).connect(c.destination);
    lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    lp.Q.value = 0.6;
    mus = c.createGain();
    mus.gain.value = 0;
    lp.connect(mus).connect(out);
    nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = nz.getChannelData(0);
    let s = 9;
    for (let i = 0; i < d.length; i++) {
      s = (s * 16807) % 2147483647;
      d[i] = s / 1073741823.5 - 1;
    }
  };
  const env = (g, t, a, p, d) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(p, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };
  const noise = (
    t,
    { f, to = f, q = 1, type = 'bandpass', p = 0.3, a = 0.002, d = 0.1, rate = 1, o = out, off = 0 },
  ) => {
    const s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = nz;
    s.playbackRate.value = rate;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    b.frequency.exponentialRampToValueAtTime(to, t + a + d);
    env(g, t, a, p, d);
    s.connect(b).connect(g).connect(o);
    s.start(t, off);
    s.stop(t + a + d + 0.05);
  };
  const tone = (t, { f, to = f, type = 'sine', p = 0.3, a = 0.002, d = 0.2, o = out, bend = d }) => {
    const s = c.createOscillator(),
      g = c.createGain();
    s.type = type;
    s.frequency.setValueAtTime(f, t);
    s.frequency.exponentialRampToValueAtTime(to, t + a + bend);
    env(g, t, a, p, d);
    s.connect(g).connect(o);
    s.start(t);
    s.stop(t + a + d + 0.05);
  };
  const crack = (t, k = 1) => {
    noise(t, { f: 2600, to: 900, q: 0.8, p: 0.42 * k, d: 0.05 });
    noise(t + 0.012, { f: 700, to: 260, q: 1.2, p: 0.5 * k, d: 0.13, off: 0.4 });
    tone(t, { f: 170, to: 70, p: 0.35 * k, d: 0.12 });
    for (let i = 0; i < 5; i++)
      noise(t + 0.05 + i * 0.035 + 0.02 * Math.sin(i * 7), {
        f: 3200 + i * 400,
        q: 5,
        p: 0.07 * k,
        d: 0.02,
        off: i * 0.1,
      });
  };
  const knock = (t, f = 300, k = 1) => {
    tone(t, { f, to: f * 0.6, type: 'triangle', p: 0.26 * k, d: 0.07 });
    noise(t, { f: f * 7, q: 2, p: 0.12 * k, d: 0.025, off: f / 900 });
  };
  const FX = {
    crack: (t) => crack(t),
    crack2: (t) => crack(t, 0.6),
    slide: (t) => noise(t, { f: 420, to: 900, q: 0.7, p: 0.13, a: 0.25, d: 0.55, rate: 0.6 }),
    pull: (t) => {
      noise(t, { f: 240, to: 900, q: 3, p: 0.35, a: 0.05, d: 0.16 });
      tone(t + 0.12, { f: 210, to: 720, p: 0.4, d: 0.1, bend: 0.09 });
    },
    fly: (t) => {
      noise(t, { f: 260, to: 1500, q: 1.1, p: 0.26, a: 0.96, d: 0.45 });
      noise(t + 1.28, { f: 1500, to: 240, q: 1.1, p: 0.24, a: 0.06, d: 0.96, off: 0.5 });
      tone(t, { f: 120, to: 340, p: 0.1, a: 1.02, d: 1.15, bend: 1.54 });
    },
    land: (t) => {
      tone(t, { f: 150, to: 46, p: 0.85, d: 0.34, bend: 0.14 });
      tone(t + 0.02, { f: 620, to: 180, p: 0.24, d: 0.08 });
      noise(t, { f: 900, to: 200, q: 0.8, p: 0.3, d: 0.12 });
    },
    k1: (t) => knock(t, 260),
    k2: (t) => knock(t, 330),
    k3: (t) => knock(t, 240, 0.8),
    k4: (t) => knock(t, 390, 0.9),
    shut: (t) => {
      knock(t, 180, 1.4);
      noise(t, { f: 500, to: 180, q: 0.7, p: 0.2, d: 0.12 });
    },
    specs: (t) => {
      knock(t, 620, 1.1);
      tone(t + 0.01, { f: 2300, p: 0.07, d: 0.1 });
      noise(t, { f: 5200, q: 3, p: 0.12, d: 0.02 });
    },
    up: (t) => noise(t, { f: 900, to: 2600, q: 2, p: 0.09, a: 0.12, d: 0.14 }),
    ting: (t) => {
      [2093, 3136, 4186, 6272].forEach((f, i) =>
        tone(t + i * 0.006, { f, p: [0.2, 0.13, 0.08, 0.04][i], d: [0.95, 0.7, 0.5, 0.3][i] }),
      );
    },
  };
  const EV = [
    [0.05, 'crack'],
    [0.22, 'crack2'],
    [0.4, 'slide'],
    [0.62, 'crack2'],
    [0.95, 'k3'],
    [1.15, 'k1'],
    [FA - 0.22, 'pull'],
    [FA + 0.1, 'fly'],
    [FB, 'land'],
    [4.55, 'k3'],
    [4.72, 'k1'],
    [4.86, 'k2'],
    [5.02, 'k4'],
    [5.32, 'shut'],
    [ON + 0.34, 'specs'],
    [UP, 'up'],
    [WK + 0.1, 'ting'],
  ];
  /* the beat: a muffled heartbeat under the statue, silence while the brain flies, then everything at once when the glasses land */
  const kick = (t) => {
      tone(t, { f: 128, to: 44, p: 0.95, d: 0.26, bend: 0.09, o: lp });
      noise(t, { f: 1800, q: 0.7, p: 0.12, d: 0.012, o: lp });
    },
    clap = (t) => {
      for (const x of [0, 0.011, 0.024])
        noise(t + x, { f: 1500, q: 1.1, p: 0.3, d: x > 0.02 ? 0.13 : 0.015, o: lp, off: x * 9 });
    },
    hat = (t, p = 0.1, d = 0.03) => noise(t, { f: 8800, type: 'highpass', q: 0.6, p, d, o: lp });
  const N = (n) => 55 * Math.pow(2, n / 12),
    BASS = { 0: 0, 3: 0, 6: 3, 8: 5, 11: 3, 14: -2 },
    KEYS = { 4: [12, 15, 19, 22], 12: [10, 15, 17, 22] };
  const bass = (t, n) => {
      tone(t, { f: N(n), p: 0.46, a: 0.006, d: 0.2, o: lp });
      tone(t, { f: N(n) * 2, type: 'triangle', p: 0.13, a: 0.004, d: 0.14, o: lp });
    },
    keys = (t, L) =>
      L.forEach((n, i) => {
        tone(t + i * 0.007, { f: N(n + 24), type: 'triangle', p: 0.052, a: 0.004, d: 0.3, o: lp });
        tone(t + i * 0.007, { f: N(n + 24) * 2.003, p: 0.02, a: 0.004, d: 0.18, o: lp });
      });
  const beat = (i, t) => {
    const b = i % 16,
      bar = i >> 4,
      sw = i % 2 ? S16 * 0.16 : 0;
    t += sw;
    if (b == 0 || b == 10 || (b == 7 && bar % 2)) kick(t);
    if (!drop) return;
    if (b == 4 || b == 12) clap(t);
    if (b % 2 == 0) hat(t, b % 4 == 2 ? 0.12 : 0.06);
    else if (b == 15 || b == 7) hat(t, 0.05);
    if (b == 14 && bar % 4 == 3) hat(t, 0.1, 0.16);
    if (b in BASS) bass(t, BASS[b]);
    if ((b in KEYS && bar % 2 == 0) || (b == 12 && bar % 4 == 3)) keys(t, KEYS[b] || KEYS[12]);
  };
  const pump = () => {
    while (next < c.currentTime + 0.18) {
      beat(step++, next);
      next += S16;
    }
    if (drop && c.currentTime - mt > 28) {
      quiet(3);
      stop(4);
    } /* the beat is over: the button offers it again */
  };
  const quiet = (s = 0.25) => {
    clearInterval(timer);
    timer = 0;
    mus.gain.cancelScheduledValues(c.currentTime);
    mus.gain.setTargetAtTime(0, c.currentTime, s / 3);
  };
  const play = (full) => {
    clearInterval(timer);
    drop = full;
    step = 0;
    const t = c.currentTime;
    next = t + (full ? 0.01 : 0.05);
    mt = t;
    mus.gain.cancelScheduledValues(t);
    mus.gain.setValueAtTime(full ? 0.62 : 0.5, t);
    lp.frequency.cancelScheduledValues(t);
    lp.frequency.setValueAtTime(full ? 9000 : 300, t);
    timer = setInterval(pump, 40);
    pump();
  };
  const started = () => {
    if (!want || c.state != 'running') return;
    want = false;
    on = true;
    joined = false;
    out.gain.cancelScheduledValues(c.currentTime);
    out.gain.setValueAtTime(LOUD, c.currentTime);
    turned(true);
  };
  /* nothing left to play: let the sound card go too */
  const stop = (s) => {
    want = on = false;
    clearTimeout(nap);
    nap = setTimeout(() => on || c.suspend(), s * 1000);
    turned(false);
  };
  return {
    get on() {
      return on;
    },
    /* asked for, and the browser still says no */
    get waiting() {
      return want;
    },
    ask() {
      try {
        if (!c) boot();
      } catch {
        return; /* no sound on this machine: the film plays without */
      }
      want = true;
      c.resume();
      started();
    },
    /* the visitor pressed something, so now the browser may say yes (also when a phone call or another tab had stopped it) */
    press() {
      if (want || on) c.resume();
    },
    mute() {
      if (!c) return;
      out.gain.setTargetAtTime(0, c.currentTime, 0.03);
      quiet();
      stop(0.5);
    },
    away(hidden) {
      if (on) hidden ? c.suspend() : c.resume();
    },
    rewind() {
      last = 0;
      joined = false;
    },
    /* skipped to t: what lies between stays silent, and the beat comes in there, or goes on if it plays already */
    leap(t) {
      last = t;
      joined &&= drop && timer > 0;
    },
    at(t) {
      if (on && !joined) {
        /* come in where the film is: a heartbeat under the statue, silence while the brain flies, the beat once the glasses are on */
        joined = true;
        if (t < FA - 0.22) play(false);
        else if (t > ON + 0.34) play(true);
      } else if (on) {
        if (t < last - 0.01 && t > 1) last = t;
        for (const [x, n] of EV)
          if (last < x && t >= x) {
            FX[n](c.currentTime + 0.005);
            if (n == 'pull') quiet(0.2);
            if (n == 'specs' && x < UP) play(true);
          }
      }
      last = t;
    },
  };
}

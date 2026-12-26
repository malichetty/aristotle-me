// how the face moves: targets change at once, every part follows on its own spring (eyes first, brows, mouth, head last)
// f: which muscles pull and how hard, g: where the eyes go, h: how the head turns
const LOOKS = {
  /* no smile: a normal face that is awake */
  calm: { f: {}, g: [0, 0], h: [0.03, -0.01, -0.02] },
  /* sunglasses on */
  cool: { f: { smileL: 0.44, smileR: 0.26, cheeks: 0.22 }, g: [0, 0], h: [-0.05, 0.02, 0.045] },
  /* goes with the wink */
  grin: {
    f: { smileL: 0.92, smileR: 0.62, cheeks: 0.7, browR: 0.62, wide: 0.12 },
    g: [0, 0],
    h: [0.09, -0.03, 0.115],
  },
  /* the three links, one face each: glad to see you, the work face, an easy smile turned toward the words */
  about: {
    f: { browL: 0.72, browR: 0.78, wide: 0.26, smileL: 0.66, smileR: 0.58, cheeks: 0.5 },
    g: [0, 0],
    h: [0.05, -0.03, -0.085],
  },
  wrapped: {
    f: { browR: 1.0, browL: -0.05, squint: 0.3, smileL: 0.3, smileR: 0.06, cheeks: 0.1, press: 0.34 },
    g: [0, -0.02],
    h: [-0.1, -0.045, 0.06],
  },
  write: {
    f: { smileL: 0.34, smileR: 0.3, cheeks: 0.22, browL: 0.22, browR: 0.24 },
    g: [-0.36, -0.12],
    h: [-0.2, 0.03, -0.04],
  },
  /* the same on a tall screen, where the words are above him */
  writeTall: {
    f: { smileL: 0.34, smileR: 0.3, cheeks: 0.22, browL: 0.22, browR: 0.24 },
    g: [-0.24, 0.12],
    h: [-0.16, -0.1, -0.04],
  },
};
const SP = (k) => (/blink|wide|squint|down|up$/.test(k) ? 26 : /brow|frown|worry/.test(k) ? 15 : 11);
export function makeLife(names) {
  const x = new Float32Array(names.length),
    v = new Float32Array(names.length),
    st = names.map(SP),
    e = [0, 0],
    ev = [0, 0],
    hd = [0, 0, 0],
    hv = [0, 0, 0];
  let cur = LOOKS.calm,
    t = 0,
    bl = 9,
    next = 1.1,
    hop = 0,
    j = [0, 0];
  const rnd = (
      (a) => () =>
        (a = (a * 16807) % 2147483647) / 2147483647
    )(4711),
    I = Object.fromEntries(names.map((k, i) => [k, i]));
  const spring = (p, pv, to, w, z, dt) => {
    pv += (w * w * (to - p) - 2 * z * w * pv) * dt;
    return [p + pv * dt, pv];
  };
  return {
    set(name) {
      const n = LOOKS[name];
      if (Math.hypot(n.g[0] - cur.g[0], n.g[1] - cur.g[1]) > 0.12) bl = 0;
      cur = n;
    },
    step(dt) {
      for (let left = Math.min(dt, 0.1); left > 1e-6;) {
        const d = Math.min(left, 0.008);
        left -= d;
        t += d;
        bl += d;
        if (t > next) {
          bl = 0;
          next = t + 2.2 + rnd() * 2.8;
        }
        if (t > hop) {
          j = [(rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.03];
          hop = t + 0.5 + rnd() * 1.4;
        }
        for (let i = 0; i < x.length; i++)
          [x[i], v[i]] = spring(x[i], v[i], cur.f[names[i]] || 0, st[i], 0.82, d);
        for (const c of [0, 1]) [e[c], ev[c]] = spring(e[c], ev[c], cur.g[c] + j[c], 34, 0.95, d);
        const id = [
          0.03 * Math.sin(t * 0.62) + 0.016 * Math.sin(t * 1.37 + 1),
          0.016 * Math.sin(t * 0.81 + 2) + 0.008 * Math.sin(t * 1.9),
          0.018 * Math.sin(t * 0.47 + 0.6),
        ];
        for (const c of [0, 1, 2]) [hd[c], hv[c]] = spring(hd[c], hv[c], cur.h[c] + id[c], 5.6, 0.78, d);
      }
      const o = Float32Array.from(x),
        b = bl < 0.07 ? bl / 0.07 : bl < 0.1 ? 1 : Math.max(0, 1 - (bl - 0.1) / 0.15),
        s = b * b * (3 - 2 * b);
      for (const k of ['blinkL', 'blinkR']) o[I[k]] = Math.max(o[I[k]], s);
      o[I.wide] = Math.max(0, o[I.wide]);
      o[I.down] = Math.max(0, -e[1]) * 1.6;
      o[I.up] = Math.max(0, e[1]) * 1.3;
      for (let i = 0; i < o.length; i++) o[i] = Math.max(-0.12, o[i]);
      return { w: o, g: [...e], h: [...hd] };
    },
  };
}

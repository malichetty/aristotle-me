// The shapes in data/*.bin, packed small: every number is guessed from the ones before it (a mesh point from
// the triangle next to it, a point on a hair from the two points before it) and only the miss is stored,
// with range coding (rANS). `model` is that guessing. It runs the same way to pack (a tool
// that stays off GitHub) and to unpack: `io(context, value)` stores the value there, and gives it back here.
const lg = (x) => 32 - Math.clz32(x);

/* the triangles, walked edge by edge along the rim of what is done. Fills A, B, O: the edge a new point hangs on,
   and the point across it */
function topology(io, lists, n, out, E) {
  const A = new Int32Array(n),
    B = new Int32Array(n),
    O = new Int32Array(n),
    from = new Int32Array(n),
    kO = io.ctx(20),
    kV = io.ctx(1);
  let nv = 0;
  const point = (a, b, o) => {
      A[nv] = a;
      B[nv] = b;
      O[nv] = o;
      return nv++;
    },
    any = (p) => {
      const k = io(kV, E ? E.seen(nv) : 0);
      return k ? nv - k : point(p, p, p);
    };
  for (const [off, tris, wide] of lists) {
    /* rim edges X to Y with Z across, each knowing the one before and after it */
    const ix = new (wide ? Uint32Array : Uint16Array)(tris * 3),
      most = tris * 3 + 1,
      X = new Int32Array(most),
      Y = new Int32Array(most),
      Z = new Int32Array(most),
      before = new Int32Array(most),
      after = new Int32Array(most),
      dead = new Uint8Array(most),
      stack = new Int32Array(most);
    from.fill(0);
    dead[0] = 1;
    let sp = 0,
      ne = 1,
      w = 0,
      was = 0;
    const edge = (x, y, z) => {
        X[ne] = x;
        Y[ne] = y;
        Z[ne] = z;
        from[x] = ne;
        stack[sp++] = ne;
        return ne++;
      },
      link = (p, q) => {
        after[p] = q;
        before[q] = p;
      };
    while (w < ix.length) {
      let e = 0;
      while (sp > 0 && !e) if (dead[(e = stack[--sp])]) e = 0;
      if (!e) {
        E?.seed();
        const a = any(Math.max(0, nv - 1)),
          b = any(a),
          c = any(b),
          p = edge(b, a, c),
          q = edge(a, c, b),
          r = edge(c, b, a);
        ix[w++] = a;
        ix[w++] = b;
        ix[w++] = c;
        link(p, q);
        link(q, r);
        link(r, p);
        continue;
      }
      dead[e] = 1;
      const x = X[e],
        y = Y[e],
        p = before[e],
        q = after[e],
        r = !dead[q] && X[q] == y ? Y[q] : -1,
        l = !dead[p] && Y[p] == x ? X[p] : -1,
        op = io(kO + was * 4 + (r < 0 ? 0 : l < 0 ? 1 : r == l ? 2 : 3), E ? E.op(x, y, r, l) : 0);
      was = op + 1;
      if (op == 1) {
        link(p, q);
        continue;
      }
      const d = !op ? point(x, y, Z[e]) : op == -1 ? r : op == 2 ? l : nv - io(kV, E ? E.far(nv) : 0),
        g = op == 3 ? from[d] : 0,
        g0 = before[g];
      ix[w++] = x;
      ix[w++] = y;
      ix[w++] = d;
      if (d == r) dead[q] = 1;
      if (d == l) dead[p] = 1;
      if (d == r && d == l) link(before[p], after[q]);
      else if (d == r) {
        const u = edge(x, d, y);
        link(u, after[q]);
        link(p, u);
      } else if (d == l) {
        const v = edge(d, y, x);
        link(before[p], v);
        link(v, q);
      } else {
        const u = edge(x, d, y),
          v = edge(d, y, x);
        link(p, u);
        if (dead[g]) link(u, v);
        else {
          link(u, g);
          link(g0, v);
        }
        link(v, q);
      }
    }
    if (!E) out.set(new Uint8Array(ix.buffer), off);
    else E.done(ix, off);
  }
  while (nv < n) point(Math.max(0, nv - 1), Math.max(0, nv - 1), Math.max(0, nv - 1));
  return { A, B, O };
}

/* k numbers a point, guessed from its edge: halfway, plus t quarters of the step away from the point across it */
function onMesh(io, T, a, n, k, t, step, enc) {
  const c = io.ctx(12),
    miss = new Int32Array(n),
    { A, B, O } = T;
  let last = 0;
  for (let i = 0; i < n; i++) {
    const x = A[i] * k,
      y = B[i] * k,
      z = O[i] * k,
      cx = c + Math.min(11, lg(miss[A[i]] + miss[B[i]] + last));
    let m = 0;
    for (let j = 0; j < k; j++) {
      const p = i ? Math.round(((4 + t) * (a[x + j] + a[y + j]) - 2 * t * a[z + j]) / (8 * step)) : 0,
        r = io(cx, enc ? a[i * k + j] / step - p : 0);
      a[i * k + j] = (p + r) * step;
      m += r < 0 ? -r : r;
    }
    miss[i] = last = m;
  }
}

/* the way the surface faces, guessed from its triangles */
function facing(io, a, P, ix, n, step, enc) {
  const N = new Float64Array(n * 3),
    c = io.ctx(13);
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3,
      b = ix[t + 1] * 3,
      d = ix[t + 2] * 3,
      ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[d] - P[a],
      vy = P[d + 1] - P[a + 1],
      vz = P[d + 2] - P[a + 2],
      x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    for (const i of [a, b, d]) {
      N[i] += x;
      N[i + 1] += y;
      N[i + 2] += z;
    }
  }
  let m = 0;
  for (let i = 0; i < n; i++) {
    const o = i * 3,
      l = 127 / (Math.sqrt(N[o] * N[o] + N[o + 1] * N[o + 1] + N[o + 2] * N[o + 2]) || 1),
      w = [N[o] * l, N[o + 1] * l, N[o + 2] * l],
      s = w.map(Math.abs),
      big = s[0] > s[1] && s[0] > s[2] ? 0 : s[1] > s[2] ? 1 : 2,
      cx = c + Math.min(11, lg(m));
    let rest = 16129;
    m >>= 1;
    for (let j = 1; j < 3; j++) {
      const k = (big + j) % 3,
        p = Math.round(w[k] / step),
        r = io(cx, enc ? Math.round(a[o + k] / step) - p : 0);
      a[o + k] = Math.max(-127, Math.min(127, (p + r) * step));
      rest -= a[o + k] * a[o + k];
      m += r < 0 ? -r : r;
    }
    /* the third follows from the other two, nearly always */
    const p = Math.round(Math.sqrt(Math.max(0, rest))) * (w[big] < 0 ? -1 : 1);
    a[o + big] = Math.max(
      -127,
      Math.min(127, p + io(c + 12, enc ? Math.round((a[o + big] - p) / step) : 0) * step),
    );
  }
}

/* hairs of 16 points. Each hair has its own fineness: 1 << step */
function hairs(io, a, n, root, enc) {
  const cR = io.ctx(3),
    cS = io.ctx(1),
    c = io.ctx(15 * 14),
    d = [0, 0, 0],
    q = [0, 0, 0];
  for (let s = 0; s < n; s++) {
    const o = s * 48,
      sh = io(cS, enc ? enc.step[s] : 0),
      D = 1 << sh;
    for (let k = 0; k < 3; k++) {
      const p = s ? a[o - 48 + k] : 0;
      a[o + k] = p + io(cR + k, enc ? (a[o + k] - p) / root : 0) * root;
      d[k] = q[k] = 0;
    }
    let m = 0,
      m1 = 0;
    for (let j = 1; j < 16; j++) {
      const cx = c + (j - 1) * 14 + (j == 1 ? sh : Math.min(13, lg(m + m1)));
      m1 = m;
      m = 0;
      for (let k = 0; k < 3; k++) {
        const r = io(cx, enc ? (a[o + j * 3 + k] - a[o + k]) / D - q[k] - d[k] : 0);
        d[k] += r;
        q[k] += d[k];
        a[o + j * 3 + k] = a[o + k] + q[k] * D;
        m += r < 0 ? -r : r;
      }
    }
  }
}

/* a number for each point of each hair (its light and shade), in steps */
function along(io, a, n, step, enc) {
  const c = io.ctx(16 * 7);
  for (let s = 0; s < n; s++) {
    let p = 0,
      m = 0;
    for (let j = 0; j < 16; j++) {
      const i = s * 16 + j,
        v = io(
          c + j * 7 + (j < 2 ? Math.min(6, p >> 1) : Math.min(2, m) + (p ? 3 : 0)),
          enc ? Math.round(a[i] / step) - p : 0,
        );
      p += v;
      m = (m >> 1) + (v < 0 ? -2 * v : 2 * v);
      a[i] = Math.min(255, p * step);
    }
  }
}

/* small numbers in a row, k side by side */
function row(io, a, k, step, enc) {
  const c = io.ctx(k * 8);
  for (let i = 0; i < a.length; i++) {
    const p = i < k ? 0 : a[i - k] / step,
      v = io(c + (i % k) * 8 + (i < k ? 0 : Math.min(7, lg(p))), enc ? a[i] / step - p : 0);
    a[i] = (p + v) * step;
  }
}

/* how far each brow hair and lash moves with each muscle, guessed from the three nearest points of the skin */
function riding(io, a, n, skin, P, roots, shapes, nv, ns, step, enc) {
  const cell = 1200,
    grid = new Map(),
    key = (x, y, z) => ((x + 64) * 128 + y + 64) * 128 + z + 64,
    f = (v) => Math.floor(v / cell),
    near = new Int32Array(n * 3),
    wt = new Float64Array(n * 3);
  for (let i = 0; i < skin; i++) {
    const k = key(f(P[i * 3]), f(P[i * 3 + 1]), f(P[i * 3 + 2]));
    (grid.get(k) ?? grid.set(k, []).get(k)).push(i);
  }
  for (let s = 0; s < n; s++) {
    const x = roots[s * 48],
      y = roots[s * 48 + 1],
      z = roots[s * 48 + 2],
      d = [1e12, 1e12, 1e12],
      b = [0, 0, 0];
    for (let u = -1; u < 2; u++)
      for (let v = -1; v < 2; v++)
        for (let w = -1; w < 2; w++)
          for (const i of grid.get(key(f(x) + u, f(y) + v, f(z) + w)) ?? []) {
            const X = P[i * 3] - x,
              Y = P[i * 3 + 1] - y,
              Z = P[i * 3 + 2] - z,
              q = X * X + Y * Y + Z * Z + 1;
            let j = 3;
            while (j > 0 && q < d[j - 1]) j--;
            if (j < 3) {
              d.splice(j, 0, q);
              b.splice(j, 0, i);
              d.length = b.length = 3;
            }
          }
    const t = 1 / d[0] + 1 / d[1] + 1 / d[2];
    for (let j = 0; j < 3; j++) {
      near[s * 3 + j] = b[j];
      wt[s * 3 + j] = 1 / d[j] / t;
    }
  }
  const c = io.ctx(6 * 5),
    miss = new Uint8Array(n);
  for (let q = 0; q < ns; q++)
    for (let s = 0; s < n; s++) {
      let m = 0;
      const g = [0, 0, 0];
      for (let k = 0; k < 3; k++)
        for (let j = 0; j < 3; j++) g[k] += shapes[(q * nv + near[s * 3 + j]) * 3 + k] * wt[s * 3 + j];
      const cx =
        c +
        Math.min(5, lg(miss[s])) * 5 +
        Math.min(4, lg((Math.abs(g[0]) + Math.abs(g[1]) + Math.abs(g[2])) / (step * 2)));
      for (let k = 0; k < 3; k++) {
        const o = (q * n + s) * 3 + k,
          p = Math.round(g[k] / step),
          r = io(cx, enc ? Math.round(a[o] / step) - p : 0);
        a[o] = (p + r) * step;
        m += r < 0 ? -r : r;
      }
      miss[s] = Math.min(60, (miss[s] >> 1) + m);
    }
}

/* the list of what is in a file, itself stored as numbers. `enc` is only there while packing */
export function model(io, size, enc) {
  const all = io.ctx,
    c0 = all(1),
    books = {},
    int = (v) => io(c0, enc ? v : 0),
    out = enc ? enc.out : new Uint8Array(size),
    view = (C, o, n) => new C(out.buffer, o, n),
    steps = enc?.steps,
    n = int(steps?.length);
  let T,
    V,
    P,
    ix,
    skin,
    mesh = 0;
  for (let i = 0; i < n; i++) {
    const s = steps?.[i] ?? [],
      len = int(s.length),
      a = Array.from({ length: len }, (_, j) => int(s[j])),
      [kind, o] = a;
    /* pieces of one kind share what they know about how often each value comes up */
    let book = 0;
    io.ctx = (k) => (books[(kind ? i - mesh : 0) + ' ' + book++] ??= all(k));
    if (!kind) mesh = i;
    if (kind == 0) {
      /* a mesh: offset of its points, how many, step, slant, then its lists of triangles */
      V = a[2];
      const lists = [];
      for (let j = 5; j < len; j += 3) lists.push(a.slice(j, j + 3));
      T = topology(io, lists, V, out, enc?.mesh(i, V, lists));
      enc?.move(i);
      P = view(Int16Array, o, V * 3);
      onMesh(io, T, P, V, 3, a[4], a[3], enc);
      ix = view(lists[0][2] ? Uint32Array : Uint16Array, lists[0][0], lists[0][1] * 3);
      skin = 0;
      for (const v of ix) if (v >= skin) skin = v + 1;
    } else if (kind == 1 || kind == 2)
      /* numbers on that mesh: offset, how many side by side, slant, step, how many sets */
      for (let j = 0; j < a[5]; j++) {
        const z = V * a[2];
        onMesh(
          io,
          T,
          view(kind == 1 ? Uint8Array : Int16Array, o + j * z * kind, z),
          V,
          a[2],
          a[3],
          a[4],
          enc,
        );
      }
    else if (kind == 3) facing(io, view(Int8Array, o, V * 3), P, ix, V, a[2], enc);
    else if (kind == 4) hairs(io, view(Int16Array, o, a[2] * 48), a[2], a[3], enc && { step: enc.fine(i) });
    else if (kind == 5) along(io, view(Uint8Array, o, a[2] * 16), a[2], a[3], enc);
    else if (kind == 6) row(io, view(Uint8Array, o, a[2]), a[3], a[4], enc);
    else
      riding(
        io,
        view(Int16Array, o, a[2] * a[5] * 3),
        a[2],
        skin,
        P,
        view(Int16Array, a[3], a[2] * 48),
        view(Int16Array, a[4], V * a[5] * 3),
        V,
        a[5],
        a[6],
        enc,
      );
  }
  return out;
}

/* a file: its unpacked size, the size of the coded part, the number of contexts, how often each value comes up in
   each context, the coded part, the low bits of the big numbers, and a checksum */
export function unpack(u) {
  const v = new DataView(u.buffer, u.byteOffset);
  /* the last 4 bytes are a checksum. A damaged copy stops here, and the page shows the still picture */
  const end = u.length - 4;
  let sum = 2166136261;
  for (let i = 0; i < end; i++) sum = Math.imul(sum ^ u[i], 16777619);
  if (sum >>> 0 !== v.getUint32(end, true)) throw new Error('damaged file');
  const size = v.getUint32(0, true),
    coded = v.getUint32(4, true),
    nc = v.getUint32(8, true),
    sym = new Uint8Array(nc << 12),
    F = new Uint16Array(nc * 64),
    C = new Uint16Array(nc * 64);
  let f = 12;
  for (let c = 0; c < nc; c++) {
    let at = 0;
    for (let s = 0, k = u[f++]; s < k; s++) {
      let q = u[f++];
      if (q > 127) q = ((q & 127) << 8) | u[f++];
      F[c * 64 + s] = q;
      C[c * 64 + s] = at;
      sym.fill(s, (c << 12) + at, (c << 12) + (at += q));
    }
  }
  let g = f + coded,
    x = 0,
    acc = 0,
    have = 0,
    used = 0;
  for (let i = 0; i < 4; i++) x = (x << 8) | u[f++];
  const io = (c, _) => {
    const s = x & 4095,
      t = sym[(c << 12) | s],
      k = c * 64 + t;
    x = F[k] * (x >>> 12) + s - C[k];
    while (x < 8388608) x = (x << 8) | u[f++];
    let y = t;
    if (t > 15) {
      const b = ((t - 16) >> 1) + 3;
      while (have < b) {
        acc |= u[g++] << have;
        have += 8;
      }
      y = ((2 | (t & 1)) << b) | (acc & ((1 << b) - 1));
      acc >>>= b;
      have -= b;
    }
    return (y >>> 1) ^ -(y & 1);
  };
  io.ctx = (k) => (used += k) - k;
  return model(io, size);
}

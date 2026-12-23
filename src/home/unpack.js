// The shapes in data/*.bin are gzipped, and most numbers are stored as the difference from their
// neighbour because that packs smaller. This fetches one file and adds the differences up again.
export async function unpack(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const u = new Uint8Array(
    await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  );
  const v = new DataView(u.buffer);
  if (v.getUint32(0) != 0x444c5431) return u;
  const l = v.getUint32(4, true),
    h = JSON.parse(new TextDecoder().decode(u.subarray(8, 8 + l))),
    out = new Uint8Array(h.n);
  let f = 8 + l;
  for (const [o, n, e, st, od, bk, sh] of h.p) {
    const m = n / e,
      A = new Int32Array(m),
      bl = bk || m;
    for (let k = 0; k < e; k++) for (let i = 0; i < m; i++) A[i] |= u[f + k * m + i] << (8 * k);
    f += n;
    if (od < 0) {
      let hw = 0;
      for (let i = 0; i < m; i++) {
        const z = A[i];
        A[i] = hw - z;
        if (!z) hw++;
      }
    } else {
      for (let i = 0; i < m; i++) A[i] = (A[i] >>> 1) ^ -(A[i] & 1);
      if (bl < m)
        for (let i = bl; i < m; i += bl) for (let c = 0; c < st && i + c < m; c++) A[i + c] += A[i - bl + c];
      for (let q = 0; q < od; q++)
        for (let s = 0; s < m; s += bl)
          for (let i = s + st, z = Math.min(m, s + bl); i < z; i++) A[i] += A[i - st];
      if (sh) for (let i = 0; i < m; i++) A[i] <<= sh;
    }
    out.set(
      e == 4 ? new Uint8Array(A.buffer) : new Uint8Array((e == 2 ? Uint16Array : Uint8Array).from(A).buffer),
      o,
    );
  }
  return out;
}

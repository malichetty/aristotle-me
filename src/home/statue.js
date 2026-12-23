// the marble Aristotle in seven solid pieces and his sunglasses, in the same space as Aris's head (gnm/st1.py)
import * as T from 'three';
import ST from './data/statue.bin';
import SM from './data/statue.json';
export async function makeStatue(env, gun) {
  const raw = await gun(ST),
    G = new T.Group(),
    P = {};
  const marble = new T.MeshPhysicalMaterial({
    color: '#d9dce2',
    vertexColors: true,
    roughness: 0.46,
    envMap: env,
    envMapIntensity: 0.36,
    specularIntensity: 0.45,
  });
  /* the inside of the neck sits in shadow: the back light would shine straight on it */
  marble.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float hol;varying float vH;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=hol;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vH;')
      .replace(
        '#include <aomap_fragment>',
        'reflectedLight.directSpecular*=1.-vH;reflectedLight.indirectSpecular*=1.-.8*vH;reflectedLight.directDiffuse*=1.-.86*vH;',
      );
  };
  const plastic = new T.MeshPhysicalMaterial({
    color: '#fff',
    vertexColors: true,
    roughness: 0.12,
    envMap: env,
    envMapIntensity: 1.1,
    clearcoat: 0.6,
    clearcoatRoughness: 0.06,
  });
  /* the lamp in the lenses: half as bright, half as big */
  plastic.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      '{float g=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight*=mix(1.,.5*smoothstep(.10,2.6,g)+.12,smoothstep(.10,.55,g));}\n#include <opaque_fragment>',
    );
  };
  const lin = (c) => new T.Color(c),
    out = lin('#eceef2'),
    inn = lin('#e4dccf'),
    deep = lin('#c9b096'),
    pl = [lin('#fff'), lin('#fff'), lin('#0b0809'), lin('#0a0708'), lin('#dcdce0')];
  for (const d of SM) {
    const g = new T.BufferGeometry(),
      q = new Int16Array(raw.slice(d.p, d.p + d.v * 6).buffer),
      p = new Float32Array(d.v * 3);
    for (let i = 0; i < p.length; i++) p[i] = (q[i] * 4) / 32767;
    const sk = raw.subarray(d.s, d.s + d.v * 2),
      c = new Float32Array(d.v * 3),
      ho = new Uint8Array(d.v),
      sh = d.n == 'shades';
    for (let i = 0; i < d.v; i++) {
      const s = sk[i * 2] / 230,
        k = sk[i * 2 + 1];
      ho[i] = !sh && k && d.n == 'neck' ? 255 : 0;
      const b = sh ? pl[k] : k ? (d.n == 'neck' ? deep : inn) : out,
        w = sh || k ? 0 : 1 - Math.min(1, s),
        e = k ? s : Math.max(0.16, Math.pow(s, 2.5));
      c[i * 3] = b.r * (sh ? 1 : e + w * 0.05);
      c[i * 3 + 1] = b.g * (sh ? 1 : e + w * 0.02);
      c[i * 3 + 2] = b.b * (sh ? 1 : e);
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute(
      'normal',
      new T.BufferAttribute(new Int8Array(raw.slice(d.q, d.q + d.v * 3).buffer), 3, true),
    );
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    if (!sh) g.setAttribute('hol', new T.BufferAttribute(ho, 1, true));
    g.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(d.i, d.i + d.t * 12).buffer), 1));
    const m = new T.Mesh(g, sh ? plastic : marble);
    m.castShadow = m.receiveShadow = true;
    m.userData.at = new T.Vector3(...d.at);
    P[d.n] = m;
    G.add(m);
  }
  const chip = new T.MeshPhysicalMaterial({
    color: '#f1ebe2',
    roughness: 0.6,
    envMap: env,
    envMapIntensity: 0.6,
  });
  return { G, P, marble, plastic, chip };
}

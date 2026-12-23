// One brain, two heads. The marble Aristotle comes apart, his brain and his sunglasses fly over, the same layers close around the brain and it is Aris.
// He puts the sunglasses on, lifts them, winks, and drops them again. It plays once. Everything hangs on one number, time t.
import * as T from 'three';
import { makeHead, makeDraw, U, M, TURN, SHAVE, LOOSE, gun } from './head.js';
import { makePeel } from './peel.js';
import { makeInside, SKINK } from './inside.js';
import { makeLife } from './life.js';
import { makeStatue } from './statue.js';
import { makeSound } from './sound.js';
const root = document.documentElement,
  V3 = T.Vector3,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, t) => a + (b - a) * t,
  EZ = (x) => {
    x = clamp(x, 0, 1);
    return x * x * x * (x * (6 * x - 15) + 10);
  },
  SM = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
const HIM = '#ff4b1f',
  ME = '#a8c6ff',
  YAW = -0.8,
  LX = 11.5,
  END = 9.25,
  FA = 2.05,
  FB = 4.15,
  ON = 6.42,
  UP = 7.55,
  WK = 8.02,
  DN = 99,
  LY = 3;
async function start() {
  await document.fonts.ready;
  const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.toneMapping = T.NeutralToneMapping;
  r.toneMappingExposure = 1.205;
  r.autoClear = true;
  r.domElement.className = 'stage';
  r.domElement.setAttribute('aria-hidden', 'true');
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(20, 1, 0.1, 120);
  const env = (bg, low) => {
      const e = new T.Scene();
      e.background = new T.Color(bg);
      const box = (x, y, z, w, h, c, i) => {
        const m = new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        e.add(m);
      };
      box(-5.6, 4.25, 4.6, 5.5, 5.5, '#fff6ec', 5.8);
      box(5.5, 0.8, 4, 4, 6, '#f3f5ff', 1.75);
      box(0, 7, 0, 7, 7, '#fff', 1.5);
      box(4.8, 2.9, -5.1, 2.6, 7, '#eaf2ff', 6.5);
      box(-6, 1.6, -4, 2.2, 7, '#ffe9d6', 3.6);
      box(0, -6, 3, 9, 9, low, 0.55);
      const p = new T.PMREMGenerator(r),
        t = p.fromScene(e, 0.035).texture;
      p.dispose();
      return t;
    },
    eA = env('#666b74', '#c9ada0'),
    eS = env('#80706e', '#f0835f');
  const key = new T.DirectionalLight('#fffbf7', 3.0),
    KP = new V3(-5.6, 4.25, 4.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 9;
  key.shadow.autoUpdate = false;
  const sc = key.shadow.camera;
  sc.near = 1;
  sc.far = 18;
  s.add(key, key.target);
  const fill = new T.DirectionalLight('#f5f4ff', 0.72);
  fill.position.set(4.5, 1.5, 5.1);
  const rim = new T.DirectionalLight('#d3e6ff', 2.32);
  rim.position.set(4.8, 2.9, -5.1);
  const rim2 = new T.DirectionalLight('#ffebdb', 0.95);
  rim2.position.set(-4.1, 2.3, -5.2);
  s.add(fill, rim, rim2);
  U.key.value.copy(KP).normalize();
  U.keyC.value.copy(key.color).multiplyScalar(key.intensity);
  /* the wall: his orange on the left, mine on the right, a soft slanted edge between that moves with the camera */
  const wall = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        a: { value: new V3() },
        b: { value: new V3() },
        e: { value: 9 },
        c: { value: new T.Vector2(0.68, 0.5) },
        as: { value: 1.6 },
        ring: { value: 0 },
      },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader:
        'varying vec2 u;uniform vec3 a,b;uniform vec2 c;uniform float e,as,ring;void main(){float t=smoothstep(e-.42,e+.42,u.x+(u.y-.5)*.30);vec3 k=mix(a,b,t);vec2 d=(u-c)*vec2(as,1.);k+=(1.-k)*.26*exp(-dot(d,d)*4.2)*mix(.35,1.,t);{float R=length(d)-ring*1.15;k+=(1.-k)*.55*(1.-ring)*(1.-ring)*step(.001,ring)*(exp(-R*R*90.)+.5*exp(-dot(d,d)*7.));}k*=1.-.10*smoothstep(.45,0.,u.y)*mix(1.,.8,t);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(k+(n-.5)/255.,1.);}',
    }),
  );
  wall.frustumCulled = false;
  wall.renderOrder = -10;
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  wall.material.uniforms.a.value.set(...hx(HIM));
  wall.material.uniforms.b.value.set(...hx(ME));
  s.add(wall);
  const right = new V3(Math.cos(YAW), 0, -Math.sin(YAW)),
    toCam = new V3(Math.sin(YAW), 0, Math.cos(YAW)),
    PA = right.clone().multiplyScalar(LX);
  /* ---------- the two heads and what is in them ---------- */
  const [H, IN, ST] = await Promise.all([makeHead(eA), makeInside(eA, gun), makeStatue(eS, gun)]),
    DR = makeDraw(r, H, eA),
    PL = makePeel(H, eA);
  const GA = new T.Group(),
    GS = new T.Group();
  GA.position.copy(PA);
  GA.add(H.G);
  s.add(GA, GS);
  GS.add(ST.G);
  const SG = ST.P.shades,
    dS = new T.Object3D(),
    dA = new T.Object3D();
  ST.G.remove(SG);
  ST.G.add(dS);
  H.HG.add(dA);
  s.add(SG);
  SG.frustumCulled = false;
  {
    const p = SG.geometry.attributes.position,
      d = new Float32Array(p.count * 3),
      ip = (z, A, B) => {
        for (let i = 1; i < A.length; i++)
          if (z >= A[i]) return B[i - 1] + ((B[i] - B[i - 1]) * (A[i - 1] - z)) / (A[i - 1] - A[i]);
        return B.at(-1);
      };
    /* his marble hair is wide, so on him the arms bend out round it; in the air they spring straight; on me they turn in to the ear */
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        k = clamp((0.7 - z) / 0.85, 0, 1),
        sg = Math.sign(x),
        z2 = z - 0.24 * k * k,
        mx = x - sg * 0.04 * k * k;
      let sx = x;
      if (z2 < 0.66)
        sx =
          x +
          sg *
            (ip(
              z2,
              [0.66, 0.55, 0.45, 0.35, 0.25, 0.15, -0.5],
              [0.517, 0.56, 0.612, 0.668, 0.706, 0.716, 0.7],
            ) -
              (0.517 + 0.15 * (0.68 - z)));
      p.setXYZ(i, sx, p.getY(i), z2);
      d[i * 3] = mx - sx;
    }
    p.needsUpdate = true;
    SG.geometry.morphAttributes.position = [new T.BufferAttribute(d, 3)];
    SG.geometry.morphTargetsRelative = true;
    SG.updateMorphTargets();
  }
  const qa = new T.Quaternion(),
    qb = new T.Quaternion(),
    qc = new T.Quaternion(),
    eu = new T.Euler(),
    FIT = [0, 0.004, -0.05],
    FS = new V3(1.045, 1, 1.06);
  const IA = new T.Group(),
    IS = new T.Group(),
    mA = [],
    mS = [],
    BR = new T.Group(),
    bA = new T.Group();
  H.HG.add(IA);
  GS.add(IS);
  IS.scale.set(0.97, 0.95, 0.92);
  IS.position.set(0, 0.02, 0.05);
  for (const m of Object.values(IN.P)) {
    if (m.userData.c == 'neckmuscle') continue;
    if (m.userData.c == 'brain') {
      bA.add(m);
      continue;
    }
    const q = m.clone();
    q.userData = m.userData;
    IA.add(m);
    mA.push(m);
    IS.add(q);
    mS.push(q);
  }
  /* the brain is one mesh from here on */
  {
    const L = bA.children;
    let nv = 0,
      ni = 0;
    for (const m of L) {
      nv += m.geometry.attributes.position.count;
      ni += m.geometry.index.count;
    }
    const p = new Float32Array(nv * 3),
      n = new Float32Array(nv * 3),
      id = new Uint32Array(ni);
    let a = 0,
      b = 0;
    for (const m of L) {
      const g = m.geometry,
        c = g.attributes.position.count,
        x = g.index.array;
      p.set(g.attributes.position.array, a * 3);
      n.set(g.attributes.normal.array, a * 3);
      for (let i = 0; i < x.length; i++) id[b + i] = x[i] + a;
      b += x.length;
      a += c;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('normal', new T.BufferAttribute(n, 3));
    g.setAttribute('fb', new T.BufferAttribute(new Uint8Array(nv * 3), 3, true));
    g.setIndex(new T.BufferAttribute(id, 1));
    const m = new T.Mesh(g, IN.M.brain);
    m.position.set(0, -0.36, 0.22);
    m.castShadow = m.receiveShadow = true;
    BR.add(m);
    s.add(BR);
  }
  const glow = new T.PointLight('#ff6f8a', 0, 6, 1.6);
  s.add(glow); /* not a child of the brain: hiding a light makes every surface compile again */
  const eyS = H.eyes.map((e) => {
      const c = e.clone();
      c.userData = e.userData;
      IS.add(c);
      return c;
    }),
    C = ['left_eye', 'right_eye'].map((k) => new V3(...M.eyes[k].c)),
    v = new V3(),
    v2 = new V3();
  let SQ = 1; /* phone: the pieces stay closer together */
  const hsh = (t) => {
    let h = 7;
    for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 997;
    return h / 997;
  };
  /* where every inside part goes when the head is open: [layer, x, y, z] */
  const way = (m) => {
      const { n, c, at } = m.userData,
        q = Math.sign(at.x) * (Math.abs(at.x) > 0.02 ? 1 : 0);
      let L = 7,
        d = [0, 0, 0];
      if (c == 'muscle') {
        L = 5;
        d = [q * 0.34 + at.x * 0.55, (at.y - 0.1) * 0.42, 1.75];
      } else if (c == 'eyemuscle') {
        L = 6;
        d = [0, 0, 0.72];
      } else if (c == 'cartilage') {
        L = 5;
        d = [at.x * 0.8, -0.02, 2.35];
      } else if (c == 'tooth') {
        L = 8;
        d = [at.x * 1.1, /upper/.test(n) ? -0.24 : -0.8, 0.8 + at.z * 0.3];
      } else if (c == 'gum') d = /lower/.test(n) ? [0, -0.92, 0.44] : [0, -0.13, 0.44];
      else
        d = /frontal/.test(n)
          ? [0, 0.46, 0.7]
          : /parietal/.test(n)
            ? [q * 0.5, 0.46, -0.2]
            : /occipital/.test(n)
              ? [0, -0.02, -0.95]
              : /temporal/.test(n)
                ? [q * 0.66, -0.05, -0.16]
                : /cheek/.test(n)
                  ? [q * 0.52, -0.06, 0.66]
                  : /maxilla/.test(n)
                    ? [q * 0.14, -0.14, 0.6]
                    : /mandible/.test(n)
                      ? [0, -0.92, 0.44]
                      : /nasal bone/.test(n)
                        ? [q * 0.05, 0.04, 1.12]
                        : /lacrimal/.test(n)
                          ? [q * 0.12, 0.02, 0.84]
                          : /sphenoid|ethmoid/.test(n)
                            ? [0, -0.12, 0.26]
                            : [q * 0.05, -0.14, 0.45];
      return {
        m,
        L: c == 'gum' || /mandible/.test(n) ? 7 : L,
        w: c == 'gum' || /mandible/.test(n) ? 0.5 : hsh(n),
        d,
        early: /frontalis|temporalis|parietal|occipital|temporal|frontal/.test(n),
        jaw: /mandible|lower/.test(n),
        cap: /frontal bone|parietal|occipital|temporal bone/.test(n),
      };
    },
    WA = mA.map(way),
    WS = mS.map(way);
  const inside = (W, K, on, drop, hit) => {
    for (const { m, L, w, d, early, jaw, cap } of W) {
      m.visible = on && (W === WA || (early ? K(1, 0) > 0.03 : K(4, 0) > 0.012));
      /* in him it stays until the skin is shut, and is skin-coloured by then: hiding it earlier left a see-through line */ if (
        !m.visible
      )
        continue;
      const k = K(L, w, early) * (cap ? 1 + 0.16 * hit : 1);
      const ch =
        W === WA && /^(chin|mouth corner|cheek muscle)/.test(m.userData.n)
          ? /^chin/.test(m.userData.n)
            ? 1
            : 0.45
          : 0;
      /* his chin is a little shorter than the skull's: keep these under the skin */ m.position.set(
        d[0] * k * SQ,
        d[1] * k - (jaw ? drop * 0.3 : 0) + 0.05 * ch,
        (d[2] - (ch ? 0.22 : 0)) * k * SQ - 0.055 * ch,
      );
    }
  };
  const at = (o, k, x, y, z) => o.position.set(x * k * SQ, y * k, z * k * SQ);
  /* Aris apart. Order: hair, scalp, ears, nose, face, muscles, eyes, bones, teeth and tongue */
  const openA = (K, on, hit) => {
    SHAVE.value = on ? mix(0.975, 0.3, SM(0, 0.25, K(1, 0))) : 0.975;
    H.skin.visible = !on;
    for (const n in PL) PL[n].visible = on;
    IA.visible = on;
    H.teeth.visible = H.gums.visible = !on;
    const hk = K(0, 0),
      sk = K(1, 0),
      fk = K(4, 0),
      nk = K(3, 0);
    for (const h of [H.hair, H.cap, H.hshadow]) {
      const o = 0.055 * SM(0.03, 0.25, sk);
      h.position.set(0, 0.86 * sk + 0.3 * hk + o, (-1.0 * sk - 0.42 * hk) * SQ - o);
    }
    /* o: clear of the scalp, so no hair shows on its inside */ at(PL.scalp, sk, 0, 0.86, -1.0);
    at(PL.earL, K(2, 0), 1.0, 0, 0.2);
    at(PL.earR, K(2, 0.3), -1.0, 0, 0.2);
    PL.nose.position.set(0, -0.05 * fk, (2.35 * fk + 0.6 * nk) * SQ);
    for (const [n, l, w] of [
      ['scalp', 1, 0],
      ['earL', 2, 0],
      ['earR', 2, 0.3],
      ['nose', 4, 0],
      ['face', 4, 0],
    ])
      PL[n].children[1].visible = K(l, w) > 0.006;
    PL.neck.children[1].visible = K(4, 0) > 0.006;
    const f = K(4, 0);
    for (const o of [PL.face, H.brow, H.lash, H.stub]) at(o, f, 0, -0.05, 2.35);
    H.eyes.forEach((e, i) => {
      e.position.copy(C[i]);
      e.position.z += 1.25 * SQ * K(6, i * 0.4);
    });
    at(H.tongue, K(8, 0.8), 0, -0.66, 1.25);
    inside(WA, K, on, 0, hit);
  };
  const openS = (K, on, drop, shock, hit) => {
    const P = ST.P;
    at(P.hair, K(1, 0), 0, tall ? 0.86 : 1.12, -1.15);
    at(P.earL, K(2, 0), 1.0, 0, 0.2);
    at(P.earR, K(2, 0.3), -1.0, 0, 0.2);
    at(P.nose, K(3, 0), 0, -0.05, 2.95);
    at(P.face, K(4, 0), 0, 0.02, 2.35);
    at(P.beard, K(4.6, 0), 0, -0.56 - 0.25 * drop, 2.1);
    IS.visible = on;
    eyS.forEach((e, i) => {
      e.visible = K(4, 0) > 0.012;
      e.position.copy(C[i]);
      e.position.z += 1.25 * SQ * K(6, i * 0.4) + 0.22 * shock;
      e.scale.setScalar(1 + 0.16 * shock);
    });
    inside(WS, K, on, drop, hit);
  };
  const back = (x, k = 1.9) => {
    x = clamp(x, 0, 1) - 1;
    return 1 + (k + 1) * x * x * x + k * x * x;
  };
  /* where the sunglasses are at time t: on him, off him, in the air, over my face, on my nose, up for the wink, down again */
  const lift = (t) => EZ((t - UP) / 0.42) * (1 - EZ((t - DN) / 0.3));
  const shades = (t, k0, kf) => {
    const z = 2.35 * SQ;
    dS.position.set(0, (tall ? 0.8 : 1.15) * k0, z * k0);
    dS.rotation.set(-0.35 * k0, 0, 0.1 * k0);
    const u = clamp((t - ON) / 0.5, 0, 1),
      zz = 1 - Math.pow(1 - u, 3),
      yy = back(u, 1.5),
      li = lift(t),
      nod = t > DN + 0.24 ? Math.exp(-(t - DN - 0.24) * 9) * Math.sin((t - DN - 0.24) * 26) * 0.018 : 0,
      hy = mix(0.5, tall ? 0.92 : 1.12, kf),
      hz = mix(0.86, 2.3 * SQ, kf);
    dA.position.set(
      FIT[0],
      mix(hy + 0.03 * Math.sin(clock * 2.2), FIT[1], yy) + 0.335 * li + nod,
      mix(hz, FIT[2], zz) + 0.035 * li,
    );
    dA.rotation.set(
      mix(-0.34, 0, yy) - 0.3 * li,
      0.1 * Math.sin(clock * 1.7) * (1 - zz),
      mix(0.1, 0, yy) - 0.05 * li,
    );
    const e = EZ((t - FA - 0.22) / (FB - FA + 0.1));
    dS.updateWorldMatrix(true, false);
    dA.updateWorldMatrix(true, false);
    dS.getWorldPosition(v);
    dA.getWorldPosition(v2);
    if (e > 0) v.y -= GS.position.y;
    const sp = Math.sin(Math.PI * e);
    SG.position.lerpVectors(v, v2, e).addScaledVector(toCam, 1.9 * sp);
    SG.position.y += 0.55 * sp;
    dS.getWorldQuaternion(qa);
    dA.getWorldQuaternion(qb);
    SG.quaternion.slerpQuaternions(qa, qb, e);
    if (sp > 0) SG.quaternion.multiply(qc.setFromEuler(eu.set(-Math.PI * 2 * EZ(e), 0.5 * sp, 0.35 * sp)));
    SG.scale.set(1, 1, 1).lerp(FS, e);
    SG.morphTargetInfluences[0] = Math.max(e, back(clamp(k0 * 5, 0, 1), 2.4));
    SG.castShadow =
      e < 0.05
        ? k0 < 0.3
        : u > 0.9 && li < 0.06; /* held over the forehead, the rims' shadow reads as a crease in the skin */
  };
  /* fewer, cheaper hairs: the head is drawn smaller here than in the studio */
  const lod = (n) => {
    H.hair.children.forEach((o, i) => {
      const g = o.geometry,
        full = (g.userData.n ??= g.instanceCount);
      g.instanceCount = Math.round(full * n);
    });
  };
  {
    const id = [],
      a = 24,
      st = 2;
    for (let i = 0; i < a; i += st)
      id.push(i * 2, i * 2 + 1, (i + st) * 2, (i + st) * 2, i * 2 + 1, (i + st) * 2 + 1);
    for (const o of H.hair.children)
      if (o.geometry.attributes.position.count == (a + 1) * 2) o.geometry.setIndex(id);
    if (H.hshadow.geometry.attributes.position.count == (a + 1) * 2) H.hshadow.geometry.setIndex(id);
  }
  /* ---------- size and place on the page ---------- */
  let BAND = 0,
    W = 1,
    Hh = 1,
    tall = false,
    q = 1,
    pr = 1;
  const SZ = new T.Vector2();
  const size = () => {
    W = innerWidth;
    Hh = innerHeight;
    tall = W / Hh < 1.2;
    BAND = LY == 2 ? document.querySelector('.band').offsetHeight : 0;
    SQ = tall ? 0.74 : 1;
    pr = Math.min(devicePixelRatio || 1, 2) * q;
    const cap = Math.sqrt((tall ? 2.4e6 : 4.4e6) / (W * Hh));
    pr = Math.min(pr, cap);
    r.setPixelRatio(pr);
    r.setSize(W, Hh, false);
    r.getDrawingBufferSize(SZ);
    for (const m of [H.hair, H.brow, H.lash, H.stub]) m.material.uniforms.rs.value.copy(SZ);
    lod(tall ? 0.44 : 0.6);
    H.hair.children.forEach((o) => {
      const u = o.material?.uniforms?.w;
      if (u) {
        o.userData.w0 ??= u.value;
        u.value = o.userData.w0 * (tall ? 1.16 : 1.13);
      }
    });
  };
  document.body.prepend(r.domElement);
  size();
  /* ---------- time ---------- */
  let t = 0,
    dir = 1,
    rate = 1,
    wait = 1.2,
    last = 0,
    clock = 0,
    px = 0,
    py = 0,
    hx_ = 0,
    hy_ = 0,
    frames = 0,
    slow = 0,
    av = 0.0167,
    a0 = 0,
    fit = true,
    qf = 1,
    qm = 1,
    calm = 0,
    man = false,
    shown = -1,
    mood = 0,
    side = 0,
    look = '',
    half = false,
    skipT = 0,
    live = 0,
    seen = -9e9;
  const TOUCH = !matchMedia('(hover:hover)').matches;
  const life = makeLife(M.shapes);
  life.set('calm');
  const btn = document.querySelector('button');
  const say = (me) => {
    if (me === shown) return;
    shown = me;
    root.classList.toggle('me', !!me);
  };
  const curX = () => hx_,
    curY = () => hy_;
  let face = '',
    faceT = 0,
    rx = 0,
    off = 0; /* what he makes of the link under the cursor */
  const feel = (n) => {
    clearTimeout(off);
    const go = () => {
      if (n == face) return;
      face = n;
      if (n) faceT = clock;
      live = performance.now();
    };
    n ? go() : (off = setTimeout(go, 140));
  };
  const act = (t) => {
    const n =
      t < ON - 0.1
        ? 'calm'
        : t < UP - 0.05
          ? 'cool'
          : t < WK + 0.66
            ? 'grin'
            : face && t >= END - 0.25
              ? face
              : 'calm';
    if (n != look) {
      look = n;
      life.set(n);
    }
  };
  const pose = (dt) => {
    act(t);
    const fw = 1;
    const kS = (l, w) => EZ((t - l * 0.13 - w * 0.16) / 1.05),
      kA = (l, w, x) => {
        /* start and length per layer. The skull and the scalp close first, while he looks away; the face comes last, over them */ const [
          a,
          d,
        ] = x
          ? l == 5
            ? [4.03, 0.84]
            : [3.97, 0.8]
          : l == 0
            ? [3.7, 1]
            : l == 1
              ? [4.2, 0.88]
              : l == 2
                ? [4.34, 0.9]
                : l == 3
                  ? [3.8, 1]
                  : l == 4
                    ? [4.4, 1]
                    : [3.95 + (8 - l) * 0.12, 1];
        return 1 - EZ((t - a - (1 - w) * (x ? 0.06 : 0.1)) / d);
      };
    const e = EZ((t - FA - 0.12) / (FB - FA - 0.12)),
      ux = clamp((t - FA + 0.22) / 0.95, 0, 1),
      dx = clamp((t - FB + 0.72) / 0.72, 0, 1),
      up = mix(1 - (1 - ux) * (1 - ux), EZ(ux), fw),
      down = mix(EZ(dx), dx * dx, fw),
      hit = (p) => (p > 0 && p < 1 ? Math.sin(Math.PI * Math.sqrt(p)) * (1 - p) : 0),
      hA = fw * hit((t - FB) / 0.3),
      hS = (1 - fw) * hit((FA - 0.22 - t) / 0.3),
      c = EZ(t / 1.9) * (1 - EZ((t - 4.62) / 1.5)),
      seeS = e < 0.999,
      seeA = e > 0.001;
    GS.visible = seeS;
    GA.visible = seeA;
    const onS = t > 0,
      onA = Math.max(kA(4, 0), kA(1, 0), kA(2, 0)) > 0.0035;
    SKINK.value = 1 - SM(0.1, 0.38, kA(4, 0));
    const drop = EZ((t - FA + 0.12) / 0.3),
      shock = EZ((t - FA + 0.12) / 0.22);
    LOOSE.value = SM(0.05, 0.6, e < 0.5 ? kS(6, 0) : kA(6, 0));
    if (seeS) {
      openS(kS, onS, drop, shock, hS);
      const m = 1 - c;
      GS.position.y = -6.2 * SM(0, 0.27, e);
      /* he sinks away and leaves the headline clear */ GS.rotation.y =
        (hx_ * 0.16 + 0.03 * Math.sin(clock * 0.6)) * m;
    }
    /* the brain: straight up out of the skull, over the pieces and toward you, down into the other head */
    const sp = Math.sin(Math.PI * e),
      lift = up * (1 - down);
    BR.position
      .copy(right)
      .multiplyScalar(LX * e)
      .addScaledVector(toCam, 1.5 * sp + 0.35 * lift);
    BR.position.y = 0.36 + 1.72 * lift - 0.06 * (hA + hS) + 0.02 * Math.sin(clock * 2) * c;
    BR.position.z += -0.22 * (1 - 0);
    const vel = (30 * e * e * (1 - e) * (1 - e)) / 1.9;
    BR.rotation.set(
      0.25 * lift * Math.cos(Math.PI * e),
      e * Math.PI * 2 + 0.1 * Math.sin(clock * 1.3) * c * (1 - e),
      -0.28 * vel * Math.cos(Math.PI * e * 0),
    );
    const sq = 1 + 0.1 * vel,
      k0 = mix(0.95, 1, e);
    BR.scale.set(k0 * sq, k0 / Math.sqrt(sq), k0 * sq);
    BR.visible = c > 0.02 && (e > 0 || kS(1, 0) > 0.03) && !(e >= 1 && !onA);
    glow.intensity = 5 * lift * c;
    glow.position.copy(BR.position);
    if (seeA) {
      const o = life.step(dt),
        m = 1 - c;
      const shut = t < 6.02;
      lid = man ? +shut : lid + (shut - lid) * (1 - Math.exp(-dt * rate * (shut ? 24 : 9)));
      for (const k of [0, 1]) o.w[k] = Math.max(o.w[k], lid * 0.98);
      {
        const w = EZ((t - WK) / 0.13) * (1 - EZ((t - WK - 0.44) / 0.2));
        o.w[BL] = Math.max(o.w[BL], w);
        o.w[SQI] = Math.max(o.w[SQI], 0.3 * w);
        o.w[BDL] *= 1 - w;
      }
      rx += ((face && look == face ? 1 : 0) - rx) * (1 - Math.exp(-dt * 9));
      const fo = SM(WK + 0.55, WK + 1.0, t),
        keep = 1 - 0.78 * rx,
        hx_ = curX() * keep,
        hy_ = curY() * keep,
        fx_ = clamp(hx_, -1.1, 0.9),
        fy_ = clamp(hy_, -1, 1); /* he follows the cursor: lids and brows with the eyes */
      if (fo > 0) {
        const w = (n, k) => {
          const i = M.shapes.indexOf(n);
          o.w[i] = Math.max(o.w[i], k * fo);
        };
        w('up', Math.max(0, fy_) * 0.75);
        w('down', Math.max(0, -fy_) * 0.85);
        w('browL', Math.max(0, fy_) * 0.62 + Math.max(0, fx_) * 0.55);
        w('browR', Math.max(0, fy_) * 0.62 + Math.max(0, -fx_) * 0.55);
        w('smileL', 0.12);
        w('smileR', 0.1);
      }
      if (rx > 0.002) {
        const a = clock - faceT,
          b = (x) => (x > 0 && x < 1 ? Math.sin(Math.PI * x) : 0),
          add = (n, k) => {
            o.w[M.shapes.indexOf(n)] += k * rx;
          };
        if (look == 'mail') {
          const k = b((a - 0.1) / 0.24) + b((a - 0.42) / 0.24);
          add('browL', 0.26 * k);
          add('browR', 0.26 * k);
        }
        if (look == 'work') o.h[1] += 0.075 * rx * b((a - 0.3) / 0.42);
        if (look == 'write') {
          o.g[0] += 0.16 * rx * Math.sin(a * 1.5);
          o.g[1] += 0.05 * rx * Math.sin(a * 2.3);
        }
      }
      H.W.value.set(o.w);
      const hh = [
        (o.h[0] + hx_ * (0.26 - fo * (tall ? 0.04 : LY == 1 ? 0.15 : 0.05))) * m,
        (o.h[1] - hy_ * (0.1 + 0.05 * fo)) * m,
        (o.h[2] - 0.05 * fo * fx_) * m,
      ];
      TURN.value.set(...hh);
      H.NK.rotation.set(hh[1], hh[0], hh[2]);
      openA(kA, onA, hA);
      const gx = clamp(o.g[0] * 0.6 + hx_ * (0.3 + 0.3 * fo) - hh[0] * 0.75 + cy0 * m, -0.53, 0.53),
        gy = clamp(o.g[1] + hy_ * (0.16 + 0.16 * fo) + hh[1] * 0.75, -0.34, 0.34);
      /* he looks up at the sunglasses until they land */ const wt =
        SM(6.0, 6.2, t) * (1 - SM(ON + 0.18, ON + 0.36, t));
      H.eyes.forEach((q) => q.rotation.set(-gy - 0.3 * wt, gx, 0));
    }
    shades(t, kS(0, 0), onA || t < FB ? kA(4, 0) : 0);
    if (seeS && onS) {
      eyS.forEach((q) => {
        q.getWorldPosition(v);
        v2.copy(BR.position).sub(v);
        const y = clamp(Math.atan2(v2.x, Math.max(0.6, Math.abs(v2.z))), -0.7, 0.7),
          p = clamp(Math.atan2(v2.y, 2.2), -0.2, 0.6);
        q.rotation.set(-p * up, mix(YAW * 0.8, y, up), 0);
      });
    }
    /* camera */
    const asp = W / Hh,
      sqr = tall ? 0 : 1 - SM(1.25, 1.6, asp),
      mid = LY < 3 || tall,
      sxC = mid ? 0.5 : clamp(0.7 - 0.02 * (asp - 1.6), 0.66, 0.72),
      F1 = 1.466 + 0.36 * sqr,
      sxO = tall
        ? 0.41
        : LY == 1
          ? 0.4975 - (0.0795 * (1.466 / F1)) / asp
          : LY < 3
            ? 0.472
            : mix(0.635, 0.55, sqr) + mix(0.015, 0.068, sqr) * SM(3.0, 4.2, t),
      low = tall && Hh < 740,
      B = BAND / Hh,
      dC = tall
        ? Math.max(low ? (LY == 1 ? 12.9 : 11.9) : 9.6, 5.3 / asp) *
          (1 + 0.24 * SM(0.52, 0.76, asp) * (LY == 2 ? 0 : 1)) *
          (LY == 2 ? 1 + 0.07 * SM(0.5, 0.75, asp) : 1)
        : LY == 2
          ? 8.9 / (1 - B * 0.8)
          : 8.9 * (LY == 1 ? 1 + 0.34 * sqr : 1),
      dO =
        (tall ? Math.max(21, 11.8 / asp) * (low ? 1.08 : 1) : 17.2 * (1 + 0.25 * sqr)) *
        (LY == 2
          ? 1 / (1 - B * 0.75)
          : LY == 1 && !tall
            ? F1 * (1 + 0.08 * SM(3.2, 3.7, t) * (1 - SM(4.3, 5.0, t)))
            : 1),
      yC = LY == 2 ? 0.02 : tall ? (LY == 1 ? 0.1 : 0.3) : -0.1,
      yO = LY == 2 ? 0.42 : tall ? 0.95 : 0.5,
      fov = mix(20, 27, e * (1 - c)),
      zoom = Math.tan(Math.PI / 18) / Math.tan((fov * Math.PI) / 360);
    const cx = mix(sxC, sxO, c),
      d = mix(dC, dO, c) * zoom,
      y = mix(yC, yO, c),
      yaw = mix(cy0, YAW, c),
      pit = mix(0.01, 0.1, c);
    v.copy(right).multiplyScalar(LX * e);
    cam.position.set(
      v.x + Math.sin(yaw) * Math.cos(pit) * d,
      y + Math.sin(pit) * d,
      v.z + Math.cos(yaw) * Math.cos(pit) * d,
    );
    cam.lookAt(v.x, y, v.z);
    cam.aspect = asp;
    cam.fov = fov;
    const X = (cx - 0.5) * W;
    cam.setViewOffset(
      W,
      Hh,
      -X,
      LY == 2 ? BAND * 0.5 : tall ? -Hh * (LY == 1 ? 0.072 : low ? 0.05 : 0.02) : 0,
      W,
      Hh,
    );
    cam.updateMatrixWorld();
    wall.material.uniforms.e.value = mix(1.62, -0.62, e);
    wall.material.uniforms.c.value.set(cx, 0.56);
    wall.material.uniforms.as.value = asp;
    const near = e < 0.5 ? 0 : 1;
    if (near != side || !frames) {
      side = near;
    }
    key.target.position.copy(side ? PA : v2.set(0, 0, 0));
    key.position.copy(key.target.position).addScaledVector(KP, 1.45);
    key.target.updateMatrixWorld();
    const R = mix(2.2, 4.2, c);
    if (sc.right != R) {
      sc.left = sc.bottom = -R;
      sc.right = sc.top = R;
      sc.updateProjectionMatrix();
    }
    FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    if (seeS) GS.visible = FR.intersectsSphere(BS.set(v2.set(0, 0.1, 0), 3.6));
    if (seeA) GA.visible = FR.intersectsSphere(BS.set(v2.copy(PA).setY(0.1), 3.6));
    say(e > 0.3 ? 1 : 0);
    fx(e, c, dt);
  };
  const NC = 90,
    chips = new T.InstancedMesh(new T.TetrahedronGeometry(0.05), ST.chip, NC),
    CH = [];
  {
    const h = (i) => {
      const x = Math.sin(i * 127.1) * 43758.5453;
      return x - Math.floor(x);
    };
    for (let i = 0; i < NC; i++) {
      const a = (h(i) - 0.5) * 3.6,
        y = -0.4 + 1.3 * h(i + 200),
        w = 0.7 + 0.12 * h(i + 400);
      CH.push({
        p: new V3(Math.sin(a) * w, y, Math.cos(a) * w - 0.1),
        v: new V3(
          Math.sin(a) * (1 + 2.2 * h(i + 600)),
          1.1 + 2.4 * h(i + 800),
          Math.cos(a) * (1 + 2.2 * h(i + 900)),
        ),
        t: 0.05 + 0.95 * h(i + 1000) * h(i + 1100),
        s: 0.25 + 0.95 * h(i + 1200) ** 2,
        r: 6 * h(i + 1300),
      });
    }
    chips.frustumCulled = false;
    chips.castShadow = false;
    GS.add(chips);
  }
  const star = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const g = c.getContext('2d');
      g.translate(64, 64);
      const a = g.createRadialGradient(0, 0, 0, 0, 0, 30);
      a.addColorStop(0, '#fff');
      a.addColorStop(0.25, 'rgba(255,255,255,.55)');
      a.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = a;
      g.fillRect(-64, -64, 128, 128);
      g.fillStyle = '#fff';
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2);
        g.beginPath();
        g.moveTo(-3.4, 0);
        g.quadraticCurveTo(-1, -10, 0, -62);
        g.quadraticCurveTo(1, -10, 3.4, 0);
        g.fill();
      }
      const m = new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(c),
          depthTest: false,
          transparent: true,
          toneMapped: false,
        }),
      );
      m.renderOrder = 20;
      s.add(m);
      return m;
    })(),
    gl = (x) => (x > 0 && x < 1 ? Math.sin(Math.PI * x) ** 1.5 : 0);
  const m4 = new T.Matrix4(),
    fx = (e, c) => {
      chips.visible = t > 0 && t < 2.6;
      if (chips.visible)
        (CH.forEach((o, i) => {
          const a = t - o.t,
            k = a > 0 ? o.s : 0;
          v.copy(o.p).addScaledVector(o.v, Math.max(a, 0));
          v.y -= 2.9 * Math.max(a, 0) ** 2;
          eu.set(o.r + a * 7, o.r * 2 + a * 5, 0);
          m4.compose(v, qc.setFromEuler(eu), v2.set(k, k, k));
          chips.setMatrixAt(i, m4);
        }),
          (chips.instanceMatrix.needsUpdate = true));
      const u = wall.material.uniforms;
      u.ring.value = clamp((t - FB - 0.02) / 0.62, 0, 1);
      const g1 = (t - ON - 0.42) / 0.46,
        g2 = (t - WK - 0.1) / 0.5,
        g3 = (t - DN - 0.28) / 0.46,
        g = Math.max(gl(g1), gl(g2), gl(g3));
      star.visible = g > 0.01;
      if (star.visible) {
        if (gl(g2) == g && g2 < 1) {
          H.eyes[0].getWorldPosition(star.position);
          star.position.y += 0.13;
          star.position.x += 0.27;
          star.position.z += 0.3;
        } else {
          v.set(0.4, 0.09, 0.86).applyQuaternion(SG.quaternion);
          star.position.copy(SG.position).add(v);
        }
        star.scale.setScalar((gl(g2) == g ? 0.46 : 0.6) * g);
        star.material.rotation = 0.5 * (g1 < 1 ? g1 : g3 < 1 ? g3 : g2);
      }
      snd.at(t);
    };
  const cy0 = 0.16,
    FR = new T.Frustum(),
    PM = new T.Matrix4(),
    BS = new T.Sphere();
  const BL = M.shapes.indexOf('blinkL'),
    SQI = M.shapes.indexOf('squint'),
    BDL = M.shapes.indexOf('wide');
  let lid = 1,
    vel = 0;
  const frame = (ts) => {
    if (man) return;
    const raw = (ts - (last || ts - 16)) / 1000,
      dt = Math.min(0.034, raw);
    last = ts;
    clock += dt;
    frames++;
    root.style.setProperty('--mx', hx_.toFixed(3));
    root.style.setProperty('--my', hy_.toFixed(3));
    hx_ += (px - hx_) * (1 - Math.exp(-dt * 5));
    hy_ += (py - hy_) * (1 - Math.exp(-dt * 5));
    const moving = t < END;
    if (moving) {
      if (t > 6.0) rate = 1;
      if (wait > 0) wait -= dt;
      else {
        vel += (dir * rate - vel) * (1 - Math.exp(-dt * 14));
        t = clamp(t + dt * vel, 0, END);
      }
    } else {
      rate = 1;
      vel = 0;
    }
    /* phones have no cursor: he looks about by himself, a finger takes over */
    if (TOUCH && t >= END && ts - seen > 2600) {
      const k = clock * 0.55;
      px = 0.62 * Math.sin(k) * Math.cos(k * 0.31);
      py = 0.55 * Math.sin(k * 0.73 + 1.2);
      live = ts;
    }
    if (Math.abs(px - hx_) + Math.abs(py - hy_) > 0.004) live = ts;
    /* nobody moves anything: every second frame is enough for breathing and blinking, and saves the battery */
    half = !moving && (ts - live > 1200 || TOUCH) && !half;
    if (half) {
      skipT += dt;
      requestAnimationFrame(frame);
      return;
    }
    pose(dt + skipT);
    skipT = 0;
    key.shadow.needsUpdate = true;
    DR(s, cam);
    /* keep it smooth: when frames come late, draw a little smaller */
    if (frames > 30 && raw < 0.2 && fit) {
      slow = slow * 0.95 + (raw > 0.0195 ? 1 : 0) * 0.05;
      av += (raw - av) * 0.08;
      if (slow > 0.55 && q > 0.5) {
        a0 ||= av;
        if (q < 0.65 && av > 0.85 * a0) {
          fit = false;
          q = qf = qm = 1;
        } /* smaller did not help: the browser itself is capped, so keep it sharp */ else {
          q *= 0.86;
          if (moving) qf = q;
          else qm = q;
        }
        slow = calm = 0;
        size();
      } else if (moving) calm = 0;
      else if (q < qm && slow < 0.03 && ++calm > 40) {
        q = Math.min(qm, q / 0.86);
        calm = 0;
        size();
      } /* at rest there is time to be sharp again */
    }
    if (!root.classList.contains('ready')) root.classList.add('ready');
    requestAnimationFrame(frame);
  };
  /* a tap while it plays: faster. A tap on me at the end: another wink */
  const poke = () => {
    if (t < END) {
      if (t < 6) {
        rate = 4;
        wait = 0;
      }
    } else t = WK - 0.08;
  };
  const again = () => {
    root.classList.add('cut');
    setTimeout(() => {
      t = 0;
      vel = 0;
      rate = 1;
      wait = 0.75;
      look = '';
      lid = 1;
      if (q > qf) {
        q = qf;
        size();
      }
      snd.rewind();
      root.classList.remove('cut');
    }, 260);
  };
  const label = (on) => {
      btn.setAttribute('aria-pressed', on);
      btn.lastElementChild.textContent = on ? 'Sound off' : 'Play with sound';
      btn.querySelector('path').setAttribute('d', on ? 'M3 3h14v14H3z' : 'M4 2.5v15l13-7.5z');
    },
    snd = makeSound({ FA, FB, ON, UP, WK, DN, END }, () => label(false));
  btn.addEventListener('click', () => {
    const on = snd.toggle();
    label(on);
    if (on) again();
  });
  document.querySelectorAll('nav a').forEach((a, i) => {
    const n = ['mail', 'work', 'write'][i % 3];
    a.addEventListener('pointerenter', () => feel(n));
    a.addEventListener('pointerleave', (e) =>
      e.pointerType == 'touch' ? setTimeout(feel, 900, '') : feel(''),
    );
    a.addEventListener('focus', () => a.matches(':focus-visible') && feel(n));
    a.addEventListener('blur', () => feel(''));
  });
  const skip = (e) => e.target.closest?.('a,button');
  addEventListener('pointerdown', (e) => {
    if (!skip(e)) poke();
  });
  addEventListener('keydown', (e) => {
    if (skip(e) || e.metaKey || e.ctrlKey || e.altKey || e.key == 'Tab' || e.key == 'Shift') return;
    poke();
  });
  addEventListener(
    'wheel',
    () => {
      if (t < END) poke();
    },
    { passive: true },
  );
  addEventListener(
    'pointermove',
    (e) => {
      seen = live = performance.now();
      px = (e.clientX / innerWidth) * 2 - 1 - (tall || LY < 3 ? 0 : 0.36);
      py = -((e.clientY / innerHeight) * 2 - 1);
    },
    { passive: true },
  );
  root.addEventListener('pointerleave', () => {
    px = py = 0;
  });
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(size, 60);
  });
  document.addEventListener('visibilitychange', () => (last = 0));
  r.domElement.addEventListener('webglcontextlost', () => {
    root.classList.remove('live', 'ready');
  });
  /* warm up everything once, so nothing stutters later */
  for (const x of [3, 5.15, 7.2, WK + 0.2, END, 0]) {
    t = x;
    pose(0.016);
    key.shadow.needsUpdate = true;
    GA.visible = GS.visible = true;
    DR(s, cam);
  }
  t = 0;
  shown = -1;
  pose(0.016);
  requestAnimationFrame(frame);
}
if (root.classList.contains('live')) {
  let k = 0;
  for (const e of document.querySelectorAll('.q,.a')) {
    k = 0;
    const w = (n) => {
      for (const c of [...n.childNodes])
        if (c.nodeType == 3) {
          const f = document.createDocumentFragment();
          for (const x of c.textContent.split(/(\s+)/))
            if (x.trim()) {
              const i = document.createElement('i');
              i.style.setProperty('--k', k++);
              i.textContent = x;
              f.append(i);
            } else if (x) f.append(' ');
          c.replaceWith(f);
        } else w(c);
    };
    w(e);
  }
  start().catch((e) => {
    console.error(e);
    root.classList.remove('live');
    document.querySelector('.stage')?.remove();
  });
}

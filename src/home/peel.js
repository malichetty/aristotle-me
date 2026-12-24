// the skin as real pieces: face, scalp, nose, two ears. Each piece is a shell with thickness; the neck stays on.
import * as T from 'three';
import { skinMat, BEND, TURN, M } from './head.js';
import { SKINK } from './inside.js';
export const PIECES = ['neck', 'face', 'scalp', 'nose', 'earL', 'earR'];
const VP = 'attribute vec3 pa,pb;varying vec3 vPa,vPb;',
  FP = 'varying vec3 vPa,vPb;',
  cut = (i) => {
    const me = (i < 3 ? 'vPa' : 'vPb') + '.' + 'xyz'[i % 3],
      ot = [0, 1, 2, 3, 4, 5].filter((k) => k != i).map((k) => (k < 3 ? 'vPa' : 'vPb') + '.' + 'xyz'[k % 3]);
    return `{float o=${ot.reduce((a, b) => `max(${a},${b})`)};if(${me}<o)discard;}`;
  };
export function makePeel(H, env) {
  const src = H.skin.geometry,
    ix = src.index.array,
    pa = src.attributes.pa.array,
    pb = src.attributes.pb.array,
    out = {},
    w = (v, i) => (i < 3 ? pa[v * 3 + i] : pb[v * 3 + i - 3]);
  const top = (v) => {
      let m = 0,
        k = 0;
      for (let i = 0; i < 6; i++) {
        const a = w(v, i);
        if (a > m) {
          m = a;
          k = i;
        }
      }
      return k;
    },
    tv = new Uint8Array(pa.length / 3);
  for (let v = 0; v < tv.length; v++) tv[v] = top(v);
  const LJ =
    M.lipline; /* the under-layers stay clear of the lips, or they push through the line between them */
  PIECES.forEach((name, i) => {
    const id = [];
    for (let t = 0; t < ix.length; t += 3) {
      const a = ix[t],
        b = ix[t + 1],
        c = ix[t + 2];
      if (tv[a] == i || tv[b] == i || tv[c] == i) id.push(a, b, c);
    }
    const g = new T.BufferGeometry();
    for (const k in src.attributes) g.setAttribute(k, src.attributes[k]);
    g.morphAttributes = src.morphAttributes;
    g.morphTargetsRelative = true;
    g.setIndex(id);
    const G = new T.Group(),
      m = skinMat(env),
      ob = m.onBeforeCompile;
    m.customProgramCacheKey = () => 'piece' + i;
    m.onBeforeCompile = (s) => {
      ob(s);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n' + VP)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPa=pa;vPb=pb;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\n' + FP)
        .replace('#include <clipping_planes_fragment>', cut(i));
    };
    const o = new T.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    o.morphTargetInfluences = H.W.value;
    G.add(o);
    /* inside of the piece: nine thin layers from skin to flesh, so the cut edge looks solid */
    const ig = new T.InstancedBufferGeometry();
    for (const k in src.attributes) ig.setAttribute(k, src.attributes[k]);
    ig.morphAttributes = src.morphAttributes;
    ig.morphTargetsRelative = true;
    const inn = (v) =>
        pa[v * 3] + pa[v * 3 + 1] + pa[v * 3 + 2] + pb[v * 3] + pb[v * 3 + 1] + pb[v * 3 + 2] < 0.8,
      id2 = [];
    for (let t = 0; t < id.length; t += 3)
      if (!(inn(id[t]) || inn(id[t + 1]) || inn(id[t + 2]))) id2.push(id[t], id[t + 1], id[t + 2]);
    ig.setIndex(id2);
    ig.instanceCount = 9;
    const im = new T.MeshPhysicalMaterial({
      color: '#e6d6c4',
      roughness: 0.6,
      envMap: env,
      envMapIntensity: 0.7,
      side: T.DoubleSide,
    });
    im.customProgramCacheKey = () => 'in' + i;
    im.onBeforeCompile = (s) => {
      s.uniforms.turn3 = TURN;
      s.uniforms.skinK = SKINK;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n' + VP + BEND + 'varying float vL;varying vec3 vR;')
        .replace(
          '#include <defaultnormal_vertex>',
          'objectNormal=bend(objectNormal,vec3(0.),nw(position));\n#include <defaultnormal_vertex>',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvPa=pa;vPb=pb;vR=position;vL=(float(gl_InstanceID)+1.)/9.;transformed-=normal*vL*' +
            (name == 'nose' ? '.022' : /ear/.test(name) ? '.012' : '.034') +
            ';',
        )
        .replace(
          '#include <morphtarget_vertex>',
          '#include <morphtarget_vertex>\ntransformed=bend(transformed,PV,nw(position));',
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vL;varying vec3 vR;uniform float skinK;' + FP,
        )
        .replace('#include <clipping_planes_fragment>', cut(i))
        .replace(
          '#include <color_fragment>',
          'diffuseColor.rgb=mix(vec3(.72,.40,.27),vec3(.66,.36,.27),smoothstep(.0,.35,vL));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.56,.43),smoothstep(.35,.7,vL));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.315,.185),skinK);{vec3 q=(vR-vec3(' +
            M.mouth.map((x) => x.toFixed(4)).join(',') +
            '))/vec3(.30,.10,.30);diffuseColor.rgb=mix(vec3(.17,.060,.042),diffuseColor.rgb,smoothstep(.6,1.,length(q)));}/* behind the lips: lip dark, so no pale line shows between them */',
        );
      if (name == 'face')
        s.fragmentShader = s.fragmentShader.replace(
          'void main() {',
          `void main() {if(abs(vR.x)<${(LJ.hw * 1.12).toFixed(4)}&&abs(vR.y-(${LJ.cy.toFixed(4)}))<.075&&vR.z>.40)discard;`,
        );
    };
    const q = new T.Mesh(ig, im);
    q.frustumCulled = false;
    q.receiveShadow = true;
    q.morphTargetInfluences = H.W.value;
    G.add(q);
    G.visible = false;
    H.G.add(G);
    out[name] = G;
  });
  return out;
}

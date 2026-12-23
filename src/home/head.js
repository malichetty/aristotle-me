// Aris's head: skin, eyes, hair. Everything in one group, units: .12 m = 1
import * as T from 'three';
import HD from './data/head.bin';
import M from './data/head.json';
import { makeHair, loadHair } from './hair.js';
import { makeFaceHair } from './face-hair.js';
const V3 = T.Vector3,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const gun = async (b) => {
  const u = new Uint8Array(
    await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  );
  /* neighbours are stored as differences (s14/shrink.py): add them up again */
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
};
export const U = {
  key: { value: new V3(-0.5, 0.6, 0.7) },
  keyC: { value: new T.Color(1, 1, 1) },
  time: { value: 0 },
};
/* one round of Loop subdivision, kept as a recipe so shapes can be smoothed the same way */
export function loop(idx, n) {
  const em = new Map(),
    ed = [],
    nf = idx.length / 3,
    key = (a, b) => (a < b ? a * 1048576 + b : b * 1048576 + a),
    fe = new Uint32Array(nf * 3);
  for (let t = 0; t < nf; t++)
    for (let j = 0; j < 3; j++) {
      const a = idx[t * 3 + j],
        b = idx[t * 3 + ((j + 1) % 3)],
        c = idx[t * 3 + ((j + 2) % 3)],
        k = key(a, b);
      let e = em.get(k);
      if (e === undefined) {
        e = ed.length;
        em.set(k, e);
        ed.push([a, b, c, -1]);
      } else ed[e][3] = c;
      fe[t * 3 + j] = e;
    }
  const nb = Array.from({ length: n }, () => null),
    bd = new Map();
  for (const [a, b, c, d] of ed) {
    (nb[a] ??= []).push(b);
    (nb[b] ??= []).push(a);
    if (d < 0) {
      (bd.get(a) ?? bd.set(a, []).get(a)).push(b);
      (bd.get(b) ?? bd.set(b, []).get(b)).push(a);
    }
  }
  const out = new Uint32Array(nf * 12);
  for (let t = 0; t < nf; t++) {
    const a = idx[t * 3],
      b = idx[t * 3 + 1],
      c = idx[t * 3 + 2],
      x = n + fe[t * 3],
      y = n + fe[t * 3 + 1],
      z = n + fe[t * 3 + 2];
    out.set([a, x, z, b, y, x, c, z, y, x, y, z], t * 12);
  }
  return {
    idx: out,
    n: n + ed.length,
    run(src, k) {
      const o = new Float32Array((n + ed.length) * k);
      for (let i = 0; i < n; i++) {
        const q = nb[i];
        if (!q) {
          for (let c = 0; c < k; c++) o[i * k + c] = src[i * k + c];
          continue;
        }
        const b = bd.get(i);
        if (b) {
          for (let c = 0; c < k; c++)
            o[i * k + c] = 0.75 * src[i * k + c] + 0.125 * (src[b[0] * k + c] + src[(b[1] ?? b[0]) * k + c]);
          continue;
        }
        const v = q.length,
          w = v == 3 ? 0.1875 : 0.375 / v;
        for (let c = 0; c < k; c++) {
          let s = 0;
          for (const j of q) s += src[j * k + c];
          o[i * k + c] = (1 - v * w) * src[i * k + c] + w * s;
        }
      }
      ed.forEach(([a, b, c, d], e) => {
        const p = (n + e) * k;
        for (let j = 0; j < k; j++)
          o[p + j] =
            d < 0
              ? 0.5 * (src[a * k + j] + src[b * k + j])
              : 0.375 * (src[a * k + j] + src[b * k + j]) + 0.125 * (src[c * k + j] + src[d * k + j]);
      });
      return o;
    },
  };
}
const SKIN = `
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,o);a+=h3(i+o).x*w.x*w.y*w.z;}return a;}
float cell(vec3 p,out float id){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z),h=h3(i+o);float e=length(o+h-f);if(e<d){d=e;id=h.x;}}return d;}
`;
/* light that enters the skin comes out a little further on, red furthest: diffuse light is drawn on its own, spread, then put back */
export const SSS = { tex: { value: null }, rs: { value: new T.Vector2(1, 1) }, on: { value: 0 } };
/* his folds, measured on the photo: the crease over the eye, the roll and hollow under it, the shadow beside the nose, the line from nose to mouth.
   x height in head units, y tint under the eye, z dark lines, w shadow beside the nose */
const LD = M.lids,
  f4 = (v) => {
    const t = (+v).toFixed(5);
    return t;
  },
  poly = (n, c) =>
    `float ${n}(float x){return ${f4(c[0])}+x*(${f4(c[1])}+x*(${f4(c[2])}+x*(${f4(c[3])}+x*${'(' + f4(c[4]) + ')'})));}`;
const FOLDS =
  poly('lidUp', LD.up) +
  poly('lidLo', LD.lo) +
  `
 const vec2 EY=vec2(${f4(LD.ex)},${f4(LD.ey)});const float LI=${f4(LD.inn)},LO=${f4(LD.out)};
 vec4 folds(vec3 p,float open){vec2 e=vec2(abs(p.x)-EY.x,p.y-EY.y);float fr=smoothstep(.34,.46,p.z);if(fr<=0.||abs(p.y)>.70)return vec4(0.);
  float q=e.x-.012,lo=lidLo(clamp(e.x,LI,LO)),d=e.y-(-.0935+2.5*q*q),m=smoothstep(-.140,-.075,e.x)*(1.-smoothstep(.02,.120,e.x));
  float groove=exp(-d*d/(d>0.?.00016:.00060))*m,roll=exp(-(d-.030)*(d-.030)/.00030)*m;
  float under=smoothstep(-.016,.012,d)*(1.-smoothstep(lo-.006,lo+.006,e.y))*smoothstep(-.145,-.08,e.x)*(1.-smoothstep(.05,.13,e.x));
  float u=e.y-(lidUp(clamp(e.x,LI,LO))+.0255+.06*max(0.,e.x-.06)),mu=smoothstep(LI-.010,LI+.030,e.x)*(1.-smoothstep(LO-.010,LO+.020,e.x));float crease=exp(-u*u/(u>0.?.000060:.000022))*mu;
  vec2 o=(e-vec2(-.118,.080))/vec2(.050,.052);float orbit=.45*exp(-dot(o,o));
  float t=clamp((-.235-p.y)/.27,0.,1.),nx=abs(p.x)-(.168+.128*pow(t,.85)),nl=exp(-nx*nx/(nx>0.?.0007:.0024))*smoothstep(-.20,-.27,p.y)*smoothstep(-.52,-.40,p.y);
  crease*=mix(.32,1.,open);return vec4((.0008*roll-.0014*groove-.0062*crease)*fr,under*fr*.5,min(.98,max(.10*groove,crease*.95)+.16*nl)*fr,orbit*fr);}
 float lashline(vec3 p,float open){vec2 e=vec2(abs(p.x)-EY.x,p.y-EY.y);float l=e.y-lidUp(clamp(e.x,LI,LO));return (1.-smoothstep(.001,mix(.0035,.0125,open),l))*smoothstep(-.030,-.018,l)*smoothstep(LI-.006,LI+.030,e.x)*(1.-smoothstep(LO-.016,LO+.012,e.x))*smoothstep(.34,.46,p.z);}`;
export function skinMat(env, o = {}, pre = 0) {
  const m = new T.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.55,
    envMap: env,
    envMapIntensity: 1,
    specularIntensity: 0.42,
    clearcoat: 0.0,
    clearcoatRoughness: 0.39,
    sheen: 0.12,
    sheenRoughness: 0.5,
    sheenColor: new T.Color('#ffe0cf'),
    ...o,
  });
  m.customProgramCacheKey = () => 'skin' + pre;
  m.onBeforeCompile = (s) => {
    s.uniforms.turn3 = TURN;
    s.uniforms.shave = SHAVE;
    s.uniforms.sssT = SSS.tex;
    s.uniforms.sssR = SSS.rs;
    s.uniforms.sssOn = SSS.on;
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 mk;varying vec4 vK;varying vec3 vO;varying float vOpen;' + BEND,
      )
      .replace(
        '#include <defaultnormal_vertex>',
        'objectNormal=bend(objectNormal,vec3(0.),nw(position));\n#include <defaultnormal_vertex>',
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=mk;vO=position;')
      .replace(
        '#include <morphtarget_vertex>',
        '#include <morphtarget_vertex>\nvOpen=1.;\n#ifdef USE_MORPHTARGETS\nvOpen=1.-smoothstep(.04,.85,position.x>0.?morphTargetInfluences[0]:morphTargetInfluences[1]);\n#endif\ntransformed=bend(transformed,PV,nw(position));',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec4 vK;varying vec3 vO;varying float vOpen;uniform float shave,sssOn;uniform sampler2D sssT;uniform vec2 sssR;const vec3 mole=vec3(' +
          M.mole.map((x) => x.toFixed(4)).join(',') +
          ');' +
          SKIN +
          LIPS +
          FOLDS,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   float tz=exp(-dot((vO-vec3(0.,-.16,.76))*vec3(5.,2.6,3.),(vO-vec3(0.,-.16,.76))*vec3(5.,2.6,3.)))+.55*exp(-dot((vO-vec3(0.,.38,.62))*vec3(2.6,4.,3.),(vO-vec3(0.,.38,.62))*vec3(2.6,4.,3.)));
   diffuseColor.rgb*=1.+(vn(vO*5.)-.5)*.07+(vn(vO*19.)-.5)*.075+(vn(vO*80.)-.5)*.095;diffuseColor.gb*=1.-(vn(vO*11.+7.)-.5)*vec2(.15,.17)-(vn(vO*31.+3.)-.5)*vec2(.09,.10);
   // Keep the bridge broad and matte under grazing light.
   vec3 nq=(vO-vec3(0.,-.106,.76))*vec3(5.25,3.25,4.);
   float bridge=exp(-dot(nq,nq));
   vec3 cq=(vec3(abs(vO.x),vO.yz)-vec3(.335,-.165,.55))*vec3(5.,7.,5.);
   float blush=exp(-dot(cq,cq));
   diffuseColor.rgb*=1.+vec3(.010,-.012,-.010)*blush;
   // Keep pigment, oil and relief registered to the same pores as he moves.
   float id,cd=cell(vO*133.,id);
   float px=133.*max(length(dFdx(vO)),length(dFdy(vO)));
   float grain=(smoothstep(.11,.55,cd)-.79)*(1.-smoothstep(.38,.90,px));
   float oil=clamp(tz+.32*blush,0.,1.);
   float oilNoise=vn(vO*46.)-.5;
   diffuseColor.rgb*=1.+grain*(.042+.038*oil)+oilNoise*.034;
   float dotv=(1.-smoothstep(.12,.36,cd))*step(id,vK.z*1.05)*vK.z;dotv=mix(dotv,vK.z*vK.z*.14,smoothstep(.45,1.5,px));diffuseColor.rgb*=1.-vec3(.46,.43,.39)*dotv;
   vec4 lp=lips(vO);{vec3 lc=mix(vec3(.313,.143,.096),vec3(.243,.107,.073),lp.y);float ridges=vn(vec3(vO.x*(136.+vO.y*26.),vO.y*22.,3.))-.5;
   lc*=1.+.107*ridges-.15*smoothstep(.11,.23,abs(vO.x));
   diffuseColor.rgb=mix(diffuseColor.rgb,lc,lp.x*.84);
   diffuseColor.rgb*=1.-vec3(.53,.59,.61)*lp.z;diffuseColor.rgb*=1.-vec3(.12,.15,.16)*lp.w*(1.-lp.x);}
   // The lower lid has a wet pink edge. Folds, tints and the lash line sit in resting skin coordinates.
   float lx=abs(vO.x)-EY.x,ly=vO.y-EY.y-lidLo(clamp(lx,LI,LO))+.002;
   float lower=vOpen*smoothstep(.40,.48,vO.z)*smoothstep(LI-.004,LI+.02,lx)*(1.-smoothstep(LO-.02,LO+.006,lx));
   diffuseColor.rgb*=1.-lower*vec3(.16,.30,.30)*(1.-smoothstep(.002,.012,abs(ly)));
   vec4 fo=folds(vO,vOpen);
   diffuseColor.rgb*=1.-vec3(.075,.105,.105)*fo.y;diffuseColor.rgb*=1.-vec3(.33,.42,.45)*clamp(fo.w,0.,1.);
   float lashB=0.;{float ln=fo.z,ll=lashline(vO,vOpen)*smoothstep(.15,.8,vOpen);{float cl=1.-smoothstep(.10,.55,vOpen),ap=(1.-smoothstep(-.002,.004,vO.y-EY.y-lidUp(clamp(lx,LI,LO))))*smoothstep(-.012,.0,ly)*smoothstep(LI-.02,LI,lx)*(1.-smoothstep(LO,LO+.02,lx))*smoothstep(.30,.40,vO.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.205,.125),ap*cl);}diffuseColor.rgb*=1.-vec3(.36,.46,.48)*ln;diffuseColor.rgb*=1.-vec3(.15,.18,.18)*smoothstep(.30,.95,ln);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.013,.010),ll*.84);
    // Shut: the upper lashes lie on the seam. A dark curve, thicker toward the outer corner, with short lash tips under it.
    {float sh=1.-smoothstep(.04,.30,vOpen),u=clamp((lx-LI)/(LO-LI),0.,1.),w=2.*u-1.,en=smoothstep(.03,.22,u)*(1.-smoothstep(.86,.98,u)),th=(.0028+.0030*u)*en;
    float tip=.009*en*smoothstep(.3,.75,u)*smoothstep(.15,.85,vn(vec3((lx-ly*.8)*190.,1.,2.)));
    float edge=-.004-.017*w*w-th;
    lashB=smoothstep(edge-tip-.0045,edge-tip*.2+.0025,ly)*(1.-smoothstep(.008,.014,ly))*smoothstep(.34,.46,vO.z)*smoothstep(.0008,.003,th)*sh*0.;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.020,.012,.010),lashB*.86);}}
   float ml=distance(vO,mole);diffuseColor.rgb*=1.-.50*(1.-smoothstep(.0035,.0080,ml));float nf=1.-smoothstep(.4,1.4,fwidth(vO.x)*230.+fwidth(vO.y)*230.);float sc=vK.w*(1.-.30*nf*vn(vO*230.)*(1.-vK.w));// Deepen the existing hair shadow between short strands above the ears.
   float sideHair=smoothstep(.48,.58,abs(vO.x))*(1.-smoothstep(.07,.17,vO.z))*smoothstep(-.12,-.01,vO.y);
   sc=mix(sc,1.-pow(max(0.,1.-sc),4.),sideHair);
   sc=clamp(sc,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.0125,.013),pow(sc,.85)*shave);vec3 alb=diffuseColor.rgb;${pre ? 'diffuseColor.rgb=vec3(1.);' : ''}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor=roughness;roughnessFactor+=.08*bridge-.090*oil;roughnessFactor=mix(roughnessFactor,.40,lp.x*(1.-lp.y)*(1.-lp.z));roughnessFactor+=oilNoise*.12-grain*.085+vK.z*.05+sc*.3;',
      )
      .replace(
        '#include <normal_fragment_maps>',
        `{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float fade=1.-smoothstep(.38,.90,px);float a=grain*.66+oilNoise*.34+vn(vO*191.)*.39;a=mix(a,vn(vec3(vO.x*95.,vO.y*13.,3.))*1.5,lp.x);float hx=dFdx(a),hy=dFdy(a);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 gr=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-gr*.00083*fade);{float fh=folds(vO,vOpen).x;float fx=dFdx(fh),fy=dFdy(fh);vec3 g2=sign(det)*(fx*r1+fy*r2);normal=normalize(abs(det)*normal-g2*1.0);}}`,
      )
      .replace(
        '#include <lights_fragment_begin>',
        T.ShaderChunk.lights_fragment_begin
          .replace(
            'getDirectionalLightInfo( directionalLight, directLight );',
            'getDirectionalLightInfo( directionalLight, directLight );{/* light from behind: the cheeks keep it off the front of the face */float bk=smoothstep(0.,-.2,(directLight.direction*mat3(viewMatrix)).z);directLight.color*=1.-bk*.94*smoothstep(.10,.32,vO.z)*(1.-smoothstep(.42,.54,abs(vO.x)));}',
          )
          .replace(
            /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\([^;]*\)) : 1\.0;/g,
            '{float sh=receiveShadow?$1:1.;directLight.color*=pow(vec3(sh),vec3(.80,.97,1.02));}',
          ),
      )
      .replace(
        '#include <aomap_fragment>',
        `{float ao=vK.x;vec3 a3=pow(vec3(ao),vec3(.80,1.02,1.08));reflectedLight.indirectDiffuse*=a3;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(vec3(1.),a3,.45);float ks=smoothstep(.35,.88,ao)*(.62+.18*clamp(tz,0.,1.)-.10*lp.x);{vec3 tq=(vec3(abs(vO.x),vO.yz)-vec3(.52,.24,.34))*vec3(6.,3.6,4.4);float tm=exp(-dot(tq,tq));ks*=1.-.90*tm;reflectedLight.indirectSpecular*=1.-.65*tm;ks*=1.-.65*bridge;}reflectedLight.directSpecular*=ks;reflectedLight.directSpecular*=1.-.9*lashB;reflectedLight.indirectSpecular*=1.-.9*lashB;reflectedLight.directSpecular=reflectedLight.directSpecular/(1.+reflectedLight.directSpecular*2.6);{float k=(1.-.97*sc*shave)*(1.-.50*bridge);reflectedLight.directSpecular*=k;reflectedLight.indirectSpecular*=k;clearcoatSpecularDirect*=k*ks;clearcoatSpecularIndirect*=k*ao*ao;}}
   ${
     pre
       ? ''
       : `if(sssOn>.5){
    vec3 spread=texture2D(sssT,gl_FragCoord.xy/sssR).rgb*alb;
    // Keep some unscattered light in the fine, moving fold. Soften
    // the transition into the socket where the skin faces down.
    float x=abs(vO.x),dy=vO.y-(EY.y+lidUp(clamp(x-EY.x,LI,LO))+.0255+.06*max(0.,x-EY.x-.06));
    float upper=smoothstep(.055,.15,x)*(1.-smoothstep(.41,.49,x))*smoothstep(.34,.46,vO.z)
        *smoothstep(-.040,-.012,dy)*(1.-smoothstep(.040,.11,dy));
    float fold=vOpen*upper*smoothstep(.12,.20,x)*(1.-smoothstep(.37,.45,x))*(1.-smoothstep(.012,.04,abs(dy)));
    // A little surface light preserves detail where the diffusion softens it.
    vec3 light=mix(spread,reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,.085+.375*fold);
    // Transmitted light in the thin, backlit rim of the ear.
    float ear=smoothstep(.55,.69,x)*(1.-smoothstep(.02,.20,vO.z))*(1.-smoothstep(.11,.26,abs(vO.y+.08)));
    light+=ear*(1.-sc)*vec3(.072,.018,.004)*(1.-smoothstep(.14,.64,light.r));
    float crease=fold*(1.-smoothstep(.001,.008,abs(dy)));
    light+=upper*(1.-.7*fold)*max(vec3(0.),alb*1.16-light)*.29;
    reflectedLight.directDiffuse=light*(1.-vec3(.19,.25,.27)*crease);
    reflectedLight.indirectDiffuse=vec3(0.);
    // A broken reflection along the wet inner margin, fading with the blink.
    float edge=1.-smoothstep(.0002,.0021,abs(ly-.0090));
    float wet=lower*edge*(.10+.90*smoothstep(.35,.73,oilNoise+.5));
    reflectedLight.directSpecular+=vec3(.24,.23,.22)*wet*(1.-smoothstep(.042,.115,abs(lx)));
   }`
   }`,
      );
    if (pre)
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <opaque_fragment>',
          'gl_FragColor=vec4(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vViewPosition.z);',
        )
        .replace('#include <tonemapping_fragment>', '')
        .replace('#include <colorspace_fragment>', '')
        .replace('#include <dithering_fragment>', '');
    const wrap = (v) =>
      `{float nl=dot(geometryNormal,directLight.direction);vec3 w=vec3(.16,.07,.045);vec3 k=clamp((nl+w)/(1.+w),0.,1.);reflectedLight.directDiffuse+=k*directLight.color*BRDF_Lambert(${v});}`;
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_physical_pars_fragment>',
      T.ShaderChunk.lights_physical_pars_fragment
        .replace(
          'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
          wrap('material.diffuseColor'),
        )
        .replace(
          'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );',
          wrap('material.diffuseContribution'),
        ),
    );
  };
  return m;
}
/* draws the head: skin light on its own, spread in two passes, then the picture */
export function makeDraw(r, H, env) {
  const sz = new T.Vector2(),
    opt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter },
    A = new T.WebGLRenderTarget(4, 4, opt),
    B = new T.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }),
    C = new T.WebGLRenderTarget(4, 4, { ...opt, depthBuffer: false }),
    pre = skinMat(env, {}, 1),
    qs = new T.Scene(),
    qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bm = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { t: { value: null }, d: { value: new T.Vector2() }, k: { value: 1 }, last: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float k,last;
  vec3 pf(float x){vec3 g=exp(-x*x/(2.*vec3(.0024*.0024,.0085*.0085,.024*.024)));vec3 n=vec3(1./.0024,1./.0085,1./.024)*.0024;g*=n;return vec3(dot(g,vec3(.22,.36,.42)),dot(g,vec3(.52,.40,.08)),dot(g,vec3(.82,.17,.01)));}
  void main(){vec4 c=texture2D(t,u);if(c.a<=0.){if(last>.5){vec4 s=vec4(0.);for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){vec4 q=texture2D(t,u+vec2(x,y)/vec2(textureSize(t,0)));if(q.a>0.)s+=vec4(q.rgb,1.);}gl_FragColor=s.a>0.?vec4(s.rgb/s.a,0.):vec4(0.);}else gl_FragColor=vec4(0.);return;}
   vec3 w=pf(0.),s=c.rgb*w,n=w;for(int i=1;i<13;i++){float f=float(i)/12.,x=.058*f*f*.75+.058*f*.25;for(int j=-1;j<2;j+=2){vec4 q=texture2D(t,u+d*(x*k/c.a)*float(j));if(q.a<=0.)continue;float z=(q.a-c.a)/.03;float e=.058*(1.5*f+.25);vec3 g=pf(x)*e*30.*exp(-z*z);s+=q.rgb*g;n+=g;}}gl_FragColor=vec4(s/n,c.a);}`,
  });
  bm.fragmentShader = bm.fragmentShader.replace('vec3 w=pf(0.)', 'vec3 w=pf(0.)*.058*.25*30.*.5');
  qs.add(new T.Mesh(new T.PlaneGeometry(2, 2), bm));
  const go = (a, b, x, y, k, l) => {
    bm.uniforms.t.value = a.texture;
    bm.uniforms.d.value.set(x, y);
    bm.uniforms.k.value = k;
    bm.uniforms.last.value = l;
    r.setRenderTarget(b);
    r.render(qs, qc);
  };
  const cc = new T.Color(),
    skinLayer = 31;
  return (s, cam, exact) => {
    H.eyes.forEach((e, i) => {
      if (e.children[1]) e.children[1].visible = H.W.value[i] < 0.62;
    });
    if (!H.skin.visible) {
      SSS.on.value = 0;
      r.shadowMap.autoUpdate = true;
      r.render(s, cam);
      return;
    }
    r.getDrawingBufferSize(sz);
    if (A.width != sz.x || A.height != sz.y) for (const q of [A, B, C]) q.setSize(sz.x, sz.y);
    // The skin pass also builds the shadow map. Leave the shadow casters
    // in place and let only skin and lights through the camera for this pass.
    const bg = s.background,
      m = H.skin.material,
      restore = [],
      view = cam.layers.mask;
    const save = (layers) => restore.push([layers, layers.mask]);
    save(cam.layers);
    cam.layers.set(skinLayer);
    s.traverseVisible((o) => {
      if (o === H.skin || o.isLight) {
        if (o.isLight && !(o.layers.mask & view)) return;
        save(o.layers);
        o.layers.enable(skinLayer);
        if (o.castShadow && o.shadow && o.shadow.camera.layers.mask === 1) {
          const sl = o.shadow.camera.layers;
          save(sl);
          sl.mask = view;
          sl.enable(skinLayer);
        }
      } else if (o.layers.isEnabled(skinLayer)) {
        save(o.layers);
        o.layers.disable(skinLayer);
      }
    });
    s.background = null;
    H.skin.material = pre;
    r.shadowMap.autoUpdate = true;
    r.getClearColor(cc);
    const ca = r.getClearAlpha();
    r.setClearColor(0, 0);
    r.setRenderTarget(A);
    r.clear();
    r.render(s, cam);
    H.skin.material = m;
    for (const [layers, mask] of restore) layers.mask = mask;
    s.background = bg;
    const kp = cam.projectionMatrix.elements[5] * 0.5;
    go(A, B, sz.y / sz.x, 0, kp, 0);
    go(B, C, 0, 1, kp, 1);
    r.setRenderTarget(null);
    r.setClearColor(cc, ca);
    SSS.tex.value = C.texture;
    SSS.rs.value.copy(sz);
    SSS.on.value = 1;
    r.shadowMap.autoUpdate = false;
    r.render(s, cam);
    r.shadowMap.autoUpdate = true;
  };
}
const LJ = M.lipline,
  f7 = (a) => 'float[7](' + a.map((v) => v.toFixed(4)).join(',') + ')',
  g4 = (v) => v.toFixed(5);
const LIPS = `
 float knot(float a,float k[7]){float t=clamp(a/${g4(LJ.hw / 6)},0.,5.999),i=floor(t),f=t-i;int j=int(i);float p1=k[j],p2=k[j+1],p0=j>0?k[j-1]:k[1],p3=j<5?k[j+2]:2.*p2-p1;return .5*(2.*p1+(p2-p0)*f+(2.*p0-5.*p1+4.*p2-p3)*f*f+(3.*p1-p0-3.*p2+p3)*f*f*f);}
 const float LU[7]=${f7(LJ.LU)};const float LL[7]=${f7(LJ.LL)};
 /* x: inside the lips, y: upper lip, w: shade under the lower lip and in the corners */
 vec4 lips(vec3 p){float a=abs(p.x),front=smoothstep(.42,.52,p.z);if(a>.34||p.y>${g4(LJ.cy + 0.16)}||p.y<${g4(LJ.cy - 0.21)})return vec4(0.);float u=knot(min(a,${g4(LJ.hw)}),LU),l=knot(min(a,${g4(LJ.hw)}),LL),wd=1.-smoothstep(${g4(LJ.hw - 0.03)},${g4(LJ.hw + 0.008)},a);float m=smoothstep(-.006,.006,u-p.y)*smoothstep(-.008,.010,p.y-l)*wd*front;
  // Track the dip and the two shallow peaks of the contact line.
  float mid=${g4(LJ.cy)}+.003+.0038*exp(-pow(abs(a-.086)/.05,2.))-.003*smoothstep(.12,.22,a);
  float d=p.y-mid,contact=(1.-smoothstep(.0004,.0078,abs(d)))*(1.-smoothstep(.174,.231,a))*front;
  vec2 c=vec2(a-${g4(LJ.hw + 0.012)},(p.y-(${g4(LJ.cy)}))*1.25);float sh=.8*exp(-pow(abs(p.y-l+.030)/.022,2.))*(1.-smoothstep(.03,.17,a))+.8*exp(-dot(c,c)/.0007);return vec4(m,smoothstep(-.006,.005,d),contact,sh*front);}
 `;
export const SHAVE = { value: 0.975 };
export const TURN = { value: new V3() }; /* yaw, pitch, roll of the head */
export const PIV = [0, -0.86, -0.3];
export const BEND = `uniform vec3 turn3;vec3 bend(vec3 p,vec3 c,float w){p-=c;vec3 a=turn3*w;float s=sin(a.z),k=cos(a.z);p.xy=vec2(k*p.x-s*p.y,s*p.x+k*p.y);s=sin(a.y);k=cos(a.y);p.yz=vec2(k*p.y-s*p.z,s*p.y+k*p.z);s=sin(a.x);k=cos(a.x);p.xz=vec2(k*p.x+s*p.z,-s*p.x+k*p.z);return p+c;}
const vec3 PV=vec3(${PIV.map((x) => x.toFixed(3))});float nw(vec3 p){return smoothstep(-1.45,-.62,p.y+.18*p.z);}\n`;
export async function makeHead(env) {
  const raw = await gun(HD),
    P = (k) => {
      const [o, l] = M.parts[k];
      return raw.slice(o, o + l);
    },
    i16 = (k) => new Int16Array(P(k).buffer),
    u32 = (k) => new Uint32Array(P(k).buffer);
  const G = new T.Group(),
    q = i16('pos'),
    n = M.n,
    pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) pos[i] = (q[i] * 4) / 32767;
  const col = P('col'),
    ao = P('ao'),
    lip = P('lip'),
    st = P('stub'),
    HP = await loadHair(gun),
    sc = HP('scalp'),
    mk = new Float32Array(n * 4),
    cf = new Float32Array(n * 3),
    lin = new T.Color();
  for (let i = 0; i < n; i++) {
    mk.set([ao[i] / 255, lip[i] / 255, st[i] / 255, sc[i] / 255], i * 4);
    lin.setRGB(col[i * 3] / 255, col[i * 3 + 1] / 255, col[i * 3 + 2] / 255, T.SRGBColorSpace);
    cf.set([lin.r, lin.g, lin.b], i * 3);
  }
  /* every muscle is a stored movement of the whole face; W holds how hard each one pulls */
  const NS = M.shapes.length,
    W = { value: new Float32Array(NS) },
    sd = i16('shapes'),
    DK = (0.03 / 32767) * M.S;
  const part = (idx, smooth, extra) => {
    /* only the points this part uses, smoothed once if asked, with all muscles */
    const map = new Map(),
      id = new Uint32Array(idx.length),
      src = [];
    for (let i = 0; i < idx.length; i++) {
      let k = map.get(idx[i]);
      if (k === undefined) {
        k = src.length;
        map.set(idx[i], k);
        src.push(idx[i]);
      }
      id[i] = k;
    }
    const m = src.length,
      take = (a, k) => {
        const o = new Float32Array(m * k);
        for (let i = 0; i < m; i++) for (let c = 0; c < k; c++) o[i * k + c] = a[src[i] * k + c];
        return o;
      },
      R = smooth ? loop(id, m) : { idx: id, n: m, run: (a) => a },
      g = new T.BufferGeometry(),
      p0 = take(pos, 3),
      P0 = R.run(p0, 3),
      ix = new T.BufferAttribute(R.idx, 1);
    const nrm = (p) => {
      const t = new T.BufferGeometry();
      t.setAttribute('position', new T.BufferAttribute(p, 3));
      t.setIndex(ix);
      t.computeVertexNormals();
      return t.attributes.normal.array;
    };
    g.setAttribute('position', new T.BufferAttribute(P0, 3));
    g.setIndex(ix);
    const N0 = nrm(P0);
    g.setAttribute('normal', new T.BufferAttribute(N0, 3));
    for (const [k, a, c] of extra || []) g.setAttribute(k, new T.BufferAttribute(R.run(take(a, c), c), c));
    const mp = [],
      mn = [];
    for (let k = 0; k < NS; k++) {
      const d = new Float32Array(m * 3);
      for (let i = 0; i < m; i++)
        for (let c = 0; c < 3; c++) d[i * 3 + c] = sd[(k * n + src[i]) * 3 + c] * DK;
      const D = R.run(d, 3),
        q = new Float32Array(D.length);
      for (let i = 0; i < q.length; i++) q[i] = P0[i] + D[i];
      const N1 = nrm(q);
      for (let i = 0; i < q.length; i++) N1[i] -= N0[i];
      mp.push(new T.BufferAttribute(D, 3));
      mn.push(new T.BufferAttribute(N1, 3));
    }
    g.morphAttributes.position = mp;
    g.morphAttributes.normal = mn;
    g.morphTargetsRelative = true;
    return g;
  };
  const muscles = [],
    put = (g, m, cast, to = G) => {
      const o = new T.Mesh(g, m);
      o.receiveShadow = true;
      o.castShadow = !!cast;
      o.frustumCulled = false;
      o.morphTargetInfluences = W.value;
      muscles.push(o);
      to.add(o);
      return o;
    };
  const pr = P('pw'),
    pw = { a: new Float32Array(n * 3), b: new Float32Array(n * 3) };
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 3; c++) {
      pw.a[i * 3 + c] = pr[i * 6 + c] / 255;
      pw.b[i * 3 + c] = pr[i * 6 + 3 + c] / 255;
    }
  const L = null,
    skin = put(
      part(u32('idx'), !0, [
        ['color', cf, 3],
        ['mk', mk, 4],
        ['pa', pw.a, 3],
        ['pb', pw.b, 3],
      ]),
      skinMat(env),
      1,
    );
  {
    const d = new T.MeshDepthMaterial();
    d.onBeforeCompile = (s) => {
      s.uniforms.turn3 = TURN;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n' + BEND)
        .replace(
          '#include <morphtarget_vertex>',
          '#include <morphtarget_vertex>\ntransformed=bend(transformed,PV,nw(position));',
        );
    };
    skin.customDepthMaterial = d;
  }
  const base = G,
    NK = new T.Group(),
    HG = new T.Group();
  NK.position.fromArray(PIV);
  HG.position.fromArray(PIV).negate();
  NK.rotation.order = 'YXZ';
  NK.add(HG);
  base.add(NK);
  const wet = (c, r, o = {}) => {
    const m = new T.MeshPhysicalMaterial({
      color: c,
      roughness: r,
      envMap: env,
      envMapIntensity: 0.55,
      side: T.DoubleSide,
      ...o,
    });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vO;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vO;')
        .replace(
          '#include <aomap_fragment>',
          `{float k=smoothstep(${(M.mouth[2] - 0.42).toFixed(3)},${(M.mouth[2] + 0.01).toFixed(3)},vO.z);k=mix(.05,1.,k*k)*mix(1.,.55,smoothstep(.10,.24,abs(vO.x)));reflectedLight.indirectDiffuse*=k;reflectedLight.indirectSpecular*=k;reflectedLight.directDiffuse*=mix(.3,1.,k);reflectedLight.directSpecular*=k;}`,
        );
    };
    return m;
  };
  const teeth = put(part(u32('teeth'), !0), wet('#f1eadc', 0.2, { ior: 1.55 }), 0, HG),
    gums = put(part(u32('gums')), wet('#a4605a', 0.34), 0, HG),
    tongue = put(part(u32('tongue')), wet('#b4605a', 0.38), 0, HG);
  teeth.position.set(0, 0.006, -0.022);
  gums.position.set(0, 0.006, -0.022);
  const eyes = [];
  for (const k of ['left_eye', 'right_eye']) {
    const e = M.eyes[k],
      E = new T.Group();
    E.position.fromArray(e.c);
    const ball = new T.Mesh(new T.SphereGeometry(e.r * 0.985, 72, 48), eyeMat(env, e, E));
    ball.receiveShadow = true;
    E.add(ball);
    const cg = new T.SphereGeometry(e.r * 0.992, 96, 64, 0, Math.PI * 2, 0, 0.62),
      cp = cg.attributes.position,
      a = new V3();
    const ra = (e.iris / e.r) * IR;
    for (let i = 0; i < cp.count; i++) {
      a.fromBufferAttribute(cp, i);
      const t = Math.hypot(a.x, a.z) / e.r,
        b = 1 - T.MathUtils.smoothstep(t, ra * 0.25, ra * 1.22);
      a.multiplyScalar(1 + 0.082 * b);
      cp.setXYZ(i, a.x, a.z * -1, a.y);
    }
    cg.computeVertexNormals();
    const cor = new T.Mesh(
      cg,
      new T.MeshPhysicalMaterial({
        color: '#000',
        ior: 2.1,
        roughness: 0.03,
        metalness: 0,
        envMap: env,
        envMapIntensity: 0.18,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        specularIntensity: 1,
      }),
    );
    cor.renderOrder = 3;
    cor.material.onBeforeCompile = (s) => {
      s.uniforms.eyeKey = U.key;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vE0;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvE0=length(position.xy)/' + (e.r * ra).toFixed(5) + ';',
        );
      s.fragmentShader = s.fragmentShader.replace(
        '#include <common>',
        '#include <common>\nvarying float vE0;uniform vec3 eyeKey;',
      );
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    // Softbox reflected in the cornea. Follow the key when the camera turns.
    vec3 lightDir=mat3(viewMatrix)*eyeKey;
    vec2 center=normalize(lightDir+normalize(vViewPosition)).xy*vec2(.37,.30);
    vec2 q=normal.xy-center;
    q=mat2(.98,.17,-.17,.98)*q;
    float d=length(q*vec2(.90,1.10));
    float w=1.-smoothstep(.026,.060,d);
    float halo=1.-smoothstep(.05,.154,d);
    float in1=1.-smoothstep(.82,1.14,vE0);
    outgoingLight+=vec3(1.,.982,.94)*(w*.95+.06*halo)*in1;
    outgoingLight*=mix(1.,.22,smoothstep(.9,1.2,vE0));
    #include <opaque_fragment>`,
      );
    };
    E.add(cor);
    E.lookAt(new V3().fromArray(e.c).add(new V3().fromArray(e.ax)));
    E.userData = e;
    eyes.push(E);
    HG.add(E);
  }
  const { brow, lash, stub } = makeFaceHair({ env, G: HG, P, i16, M, U, W });
  const { hair, cap, hshadow } = makeHair({ env, G: HG, P, HP, i16, u32, pos, n, M, U, loop });
  const wear = hoodie(env);
  base.add(wear);
  return {
    G: base,
    wear,
    NK,
    HG,
    W,
    hshadow,
    teeth,
    gums,
    tongue,
    skin,
    eyes,
    hair,
    brow,
    lash,
    stub,
    cap,
    L,
    pos,
    M,
  };
}
/* what he wears: a heavy black hoodie. Three lofts round the neck (body, hood lying on the shoulders, inner edge) and two cords */
function hoodie(env) {
  const G = new T.Group(),
    K = M.neck,
    cl = (a, b, x) => {
      x = clamp((x - a) / (b - a), 0, 1);
      return x * x * (3 - 2 * x);
    },
    TAU = Math.PI * 2;
  const h2 = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    },
    ns = (x, y, px) => {
      const i = Math.floor(x),
        j = Math.floor(y),
        f = x - i,
        g = y - j,
        u = f * f * (3 - 2 * f),
        v = g * g * (3 - 2 * g),
        w = (k) => ((k % px) + px) % px;
      return (
        (h2(w(i), j) * (1 - u) + h2(w(i + 1), j) * u) * (1 - v) +
        (h2(w(i), j + 1) * (1 - u) + h2(w(i + 1), j + 1) * u) * v
      );
    };
  const cloth = (col, o = {}) => {
    const m = new T.MeshPhysicalMaterial({
      color: col,
      roughness: 0.95,
      envMap: env,
      envMapIntensity: 0.9,
      sheen: 0.55,
      sheenRoughness: 0.55,
      sheenColor: new T.Color('#4d4b4b'),
      specularIntensity: 0.25,
      side: T.DoubleSide,
      ...o,
    });
    m.customProgramCacheKey = () => 'cloth';
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float occ;varying float vQ;varying vec3 vO;',
        )
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vQ=occ;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vQ;varying vec3 vO;' + SKIN)
        .replace(
          '#include <normal_fragment_maps>',
          '{float fd=1.-smoothstep(.3,1.2,fwidth(vO.x)*110.);float a=vn(vO*vec3(110.,110.,110.))*.0016*fd+vn(vO*vec3(5.,1.8,5.))*.022+vn(vO*vec3(11.,4.,11.))*.008;vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(a),hy=dFdy(a);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2));}',
        )
        .replace(
          '#include <aomap_fragment>',
          'reflectedLight.indirectDiffuse*=vQ;reflectedLight.indirectSpecular*=vQ;reflectedLight.directDiffuse*=mix(.35,1.,vQ);',
        );
    };
    return m;
  };
  const loft = (A, R, fn, mat) => {
    const p = new Float32Array((A + 1) * (R + 1) * 3),
      oc = new Float32Array((A + 1) * (R + 1)),
      id = [];
    for (let j = 0; j <= R; j++)
      for (let i = 0; i <= A; i++) {
        const o = j * (A + 1) + i,
          q = fn(((i % A) / A) * TAU, j / R);
        p[o * 3] = q[0];
        p[o * 3 + 1] = q[1];
        p[o * 3 + 2] = q[2];
        oc[o] = q[3] ?? 1;
        if (i < A && j < R) {
          const a = o,
            b = a + A + 1;
          id.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('occ', new T.BufferAttribute(oc, 1));
    g.setIndex(id);
    g.computeVertexNormals();
    const n = g.attributes.normal.array;
    for (let j = 0; j <= R; j++) {
      const a = j * (A + 1) * 3,
        b = a + A * 3;
      for (let c = 0; c < 3; c++) n[a + c] = n[b + c] = (n[a + c] + n[b + c]) / 2;
    }
    const o = new T.Mesh(g, mat);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    G.add(o);
    return o;
  };
  const blk = cloth('#dedbd5', { sheenColor: new T.Color('#ffffff'), sheen: 0.15, envMapIntensity: 0.8 }),
    inn = cloth('#121111');
  /* shoulders and chest */
  /* chest and two sleeves in one skin: high up one soft shape, lower down the sleeves part from the chest */
  loft(
    280,
    130,
    (th, u) => {
      const c = Math.cos(th),
        s = Math.sin(th),
        f = s > 0 ? 1 : 0,
        x0 = c * (K.rx + 0.02),
        z0 = K.z + s * (K.rz + (f ? 0.03 : 0.09)),
        dip = f ? -0.2 * Math.pow(s, 1.6) : 0.16 * Math.pow(-s, 1.4),
        w = Math.min(u / 0.42, 1),
        dn = Math.max(0, u - 0.42) * 7.2,
        fl = 1 - Math.pow(1 - w, 1.7);
      const ex = 2.25,
        q = Math.pow(
          Math.pow(Math.abs(c) / 1.92, ex) + Math.pow(Math.abs(s) / (f ? 0.9 : 0.84), ex),
          -1 / ex,
        );
      const hw = 1.42 - 0.1 * cl(0.4, 2.2, dn),
        el = 1 / Math.hypot(c / hw, s / (f ? 0.9 : 0.8)),
        C = 1.45 + 0.05 * cl(0, 2, dn),
        ra = 0.475 - 0.03 * cl(0.3, 2, dn),
        in2 = ra * ra - C * C * s * s,
        m = cl(0, 0.05, in2),
        arm = in2 > 0 ? Math.abs(c) * C + Math.sqrt(in2) : 0,
        lo = el + Math.max(arm - el, 0) * m,
        rr = q + (lo - q) * cl(0.05, 1.0, dn + 0.25 * cl(0.7, 1, w));
      let x = x0 + (c * rr - x0) * fl,
        z = z0 + (K.z - 0.06 + s * rr - z0) * fl,
        y =
          K.y +
          0.02 +
          dip * (1 - w * 0.6) -
          (0.4 + 0.1 * Math.abs(c)) * Math.pow(w, 1.2) -
          (1 - Math.sqrt(1 - Math.pow(w, 6))) * 0.44 -
          dn;
      /* cloth hangs: long soft folds that run down, a little stronger under the arms */
      const k =
        ((ns((th / TAU) * 13, u * 2.2, 13) - 0.5) * 0.06 +
          (ns((th / TAU) * 31, u * 3.2 + 4, 31) - 0.5) * 0.022) *
        w *
        (1 + 0.8 * cl(0.2, 1.2, dn) * Math.exp(-Math.pow((Math.abs(s) - 0.45) / 0.22, 2)));
      return [
        x + c * k,
        y + k * 0.3,
        z + s * k,
        (1 - 0.45 * (1 - cl(0, 0.22, u))) *
          (1 - 0.55 * cl(0.2, 1.2, dn) * Math.exp(-Math.pow((Math.abs(s) - 0.335) / 0.05, 2))),
      ];
    },
    blk,
  );
  /* the hood, down: a thick soft roll, big behind the neck, narrowing to the front where it crosses */
  const path = (th) => {
    const c = Math.cos(th),
      s = Math.sin(th),
      b = (1 - s) / 2;
    /* b: 0 front, 1 back */ const wx = K.rx + 0.115 - 0.05 * Math.pow(Math.max(s, 0), 2),
      wz = K.rz + (s > 0 ? 0.1 : 0.17);
    return [
      c * wx,
      K.y + 0.05 + 0.17 * Math.pow(b, 1.1) - 0.215 * Math.pow(Math.max(s, 0), 2.0),
      K.z + s * wz,
      b,
    ];
  };
  const roll = (ra, rb, up, out, seed, mat, oc) =>
    loft(
      220,
      40,
      (th, v) => {
        const [x, y, z, b] = path(th),
          c = Math.cos(th),
          s = Math.sin(th),
          a = v * TAU,
          w = ra + (rb - ra) * Math.pow(b, 0.9),
          hh = w * (1.02 + 0.3 * b) * (1 - 0.1 * Math.cos(a * 2));
        let cr = 0;
        for (const [q, k] of [
          [0.35, 1],
          [1.15, 0.7],
          [2.05, 0.9],
          [2.75, 0.8],
          [3.9, 0.6],
          [5.4, 0.7],
        ]) {
          let d = th - q - seed * 0.05;
          d -= TAU * Math.round(d / TAU);
          const e = d + 0.16 * Math.sin(a + q * 3);
          cr += k * (Math.exp((-e * e) / 0.012) - 0.8 * Math.exp((-(e - 0.16) * (e - 0.16)) / 0.01));
        }
        const fold =
          (ns((th / TAU) * 9 + Math.cos(a) * 0.7, v * 3 + seed, 9) - 0.5) * 0.5 +
          (ns((th / TAU) * 26, v * 5 + seed * 3, 26) - 0.5) * 0.17 +
          0.13 * cr;
        const rr = 1 + fold * (0.45 + 0.55 * b),
          rx = Math.cos(a) * w * rr,
          ry = Math.sin(a) * hh * rr * (Math.sin(a) < 0 ? 1.25 : 1);
        const lean = 0.45 * b;
        const R = rx + out + ry * lean * 0.55;
        return [
          x + c * R,
          y + ry + up * (0.4 + 0.6 * b) - rx * 0.3,
          z + s * R,
          clamp(0.22 + 0.78 * cl(-0.6, 0.7, Math.cos(a) * 0.6 + Math.sin(a) * 0.7), 0, 1) * oc,
        ];
      },
      mat,
    );
  /* a white crew-neck tee: a flat ribbed band round the neck */
  const rib = cloth('#dfdcd6', { sheenColor: new T.Color('#ffffff'), sheen: 0.15, envMapIntensity: 0.8 });
  loft(
    260,
    36,
    (th, v) => {
      const c = Math.cos(th),
        s = Math.sin(th),
        b = (1 - s) / 2,
        a = v * TAU,
        sf = Math.max(s, 0),
        wx = K.rx + 0.05,
        wz = K.rz + (s > 0 ? 0.055 : 0.1),
        x = c * wx,
        y = K.y + 0.03 + 0.13 * Math.pow(b, 1.1) - 0.205 * Math.pow(sf, 2),
        z = K.z + s * wz,
        rx = Math.cos(a) * 0.024,
        ry = Math.sin(a) * 0.05,
        lean = 0.35 + 0.25 * sf,
        r = 1 + 0.05 * Math.cos(th * 150) * Math.max(0, Math.cos(a));
      const R = rx * r - ry * lean;
      return [
        x + c * R,
        y + ry,
        z + s * R,
        clamp(0.45 + 0.55 * cl(-0.6, 0.5, Math.cos(a) * 0.8 + Math.sin(a) * 0.4), 0, 1),
      ];
    },
    rib,
  );
  return G;
}
export const LOOSE = { value: 0 }; /* 1 = the eye is out of its socket: no lid shadow on it */
const IR = 0.965; // iris size: 65 px against 80 before, on the photo's scale
function eyeMat(env, e, eye) {
  const m = new T.MeshPhysicalMaterial({ color: '#fff', roughness: 0.3, envMap: env, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    s.uniforms.orbit = { value: eye.matrix };
    s.uniforms.ir = { value: (e.iris / e.r) * IR };
    s.uniforms.pu = { value: (e.pupil / e.r) * 0.84 };
    s.uniforms.inn = { value: e.c[0] > 0 ? -1 : 1 };
    s.uniforms.loose = LOOSE;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO,vE,vSocket;uniform mat4 orbit;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvO=normalize(position);vSocket=mat3(orbit)*vO;vE=normalize((inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-position);',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vO,vE,vSocket;uniform float ir,pu,inn,loose;' + SKIN,
      )
      .replace(
        '#include <color_fragment>',
        `vec3 o=normalize(vO),e=normalize(vE);float r0=length(o.xy);
  vec3 rf=refract(-e,vec3(0.,0.,1.),.74);float dep=.13*(1.-smoothstep(ir*.7,ir*1.05,r0));vec2 p=o.xy+rf.xy/max(-rf.z,.3)*dep*step(0.,o.z);float r=o.z>0.?length(p):9.,t=r/ir,a=atan(p.y,p.x);
  vec3 socket=normalize(vSocket);vec3 wh=mix(vec3(.40,.352,.315),vec3(.31,.215,.185),smoothstep(.38,.95,abs(socket.x))*.7);float ve=vn(vec3(o.xy*38.,2.))*vn(vec3(o.yx*17.,5.));wh=mix(wh,vec3(.74,.44,.38),smoothstep(.38,.62,ve)*.18*smoothstep(ir*1.15,.9,r0));wh=mix(wh,vec3(.46,.235,.195),smoothstep(.70,.84,socket.x*inn)*.66);
  /* iris: dark ring, warm brown fibres, lighter where the light gathers opposite the lamp */
  // Break up straight spokes around the pupil and pick up amber in the lower iris.
  float fleck=vn(vec3(p*55.,inn*4.));
  a+=.056*(fleck-.5);
  float f=vn(vec3(cos(a)*13.,sin(a)*13.,r*7.))*.55+vn(vec3(cos(a)*34.,sin(a)*34.,r*9.))*.45;vec3 c=mix(vec3(.0080,.0043,.0030),vec3(.026,.0130,.0078),smoothstep(.22,.80,f));c=mix(c,vec3(.044,.0215,.011),(1.-smoothstep(.0,.20,abs(t-pu/ir-.14)))*.55*f);float ga=smoothstep(-.25,.95,dot(normalize(p+1e-4),normalize(vec2(.45,-.85))))*smoothstep(.30,.62,t)*(1.-smoothstep(.80,.98,t));c*=.89+1.30*ga;
  c*=1.+.40*(fleck-.5);c*=.66;
  c*=mix(1.,.13,smoothstep(.75,.98,t));
  c=mix(vec3(.0022),c,smoothstep(pu*.92,pu*1.10,r));wh=mix(wh,vec3(.80,.755,.70),loose);diffuseColor.rgb=mix(c,wh,smoothstep(.93,1.081,t));float irisK=1.-smoothstep(.9,1.05,t);`,
      )
      .replace(
        '#include <aomap_fragment>',
        '{float sx=socket.x+.04*inn,sy=socket.y+.06*inn*sx;float up=1.-smoothstep(-.07,.26,sy+.52*sx*sx),dn=smoothstep(-.405,-.24,sy-.32*sx*sx),cr=1.-smoothstep(.34,.92,abs(sx))*.40;vec3 k=pow(vec3(up*mix(.44,1.,dn)*cr),vec3(.75,1.,1.05));k=mix(vec3(.12,.075,.07),vec3(1.),k);k=mix(k,vec3(1.),loose);up=mix(up,1.,loose);reflectedLight.indirectDiffuse*=k;reflectedLight.directDiffuse*=mix(vec3(.16,.115,.10),vec3(1.),k);reflectedLight.indirectSpecular*=.10*up;reflectedLight.directSpecular*=.064*up;}',
      );
  };
  return m;
}
export { M, T };

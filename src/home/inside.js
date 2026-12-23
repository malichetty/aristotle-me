// what is inside the head: skull bones, jaw, rooted teeth, muscles, eye muscles, nose cartilage, brain. Shapes: BodyParts3D (CC BY 4.0) fitted to his face; face muscles are ours.
import * as T from 'three';
import IN from './data/inside.bin';
import IM from './data/inside.json';
const N3 = `vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,o);a+=h3(i+o).x*w.x*w.y*w.z;}return a;}
vec3 bump(vec3 n,vec3 vp,float a,float k){vec3 dx=dFdx(vp),dy=dFdy(vp);float hx=dFdx(a),hy=dFdy(a);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);return normalize(abs(det)*n-sign(det)*(hx*r1+hy*r2)*k);}`;
export const SKINK = {
  value: 0,
}; /* 1 = muscles and bones take the colour of skin, so the last gap before the face lands never looks like a cut */
function mat(env, o, col, nor) {
  const m = new T.MeshPhysicalMaterial({ envMap: env, side: T.DoubleSide, ...o });
  m.customProgramCacheKey = () => col + nor;
  m.onBeforeCompile = (s) => {
    s.uniforms.skinK = SKINK;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 fb;varying vec3 vO,vF;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vF=fb;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO,vF;uniform float skinK;' + N3)
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          col +
          '\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.315,.185),skinK);',
      )
      .replace('#include <normal_fragment_maps>', nor);
  };
  return m;
}
export async function makeInside(env, gun) {
  const raw = await gun(IN),
    out = {};
  const M = {
    bone: mat(
      env,
      { color: '#e6d8bb', roughness: 0.5, envMapIntensity: 0.75, specularIntensity: 0.55 },
      'float a=vn(vO*5.),b=vn(vO*21.),c=vn(vO*70.);diffuseColor.rgb*=mix(vec3(.86,.80,.70),vec3(1.05,1.03,1.),a*.6+b*.4);diffuseColor.rgb*=1.-.13*smoothstep(.62,.8,c);',
      'normal=bump(normal,vViewPosition,vn(vO*34.)*.6+vn(vO*95.)*.25,.0035);',
    ),
    tooth: mat(
      env,
      { color: '#f3ecdd', roughness: 0.2, envMapIntensity: 0.8, clearcoat: 0.5, clearcoatRoughness: 0.12 },
      'diffuseColor.rgb*=mix(vec3(.92,.84,.70),vec3(1.),smoothstep(.3,.7,vn(vO*9.)));',
      '',
    ),
    gum: mat(
      env,
      { color: '#b9655f', roughness: 0.32, envMapIntensity: 0.6 },
      '',
      'normal=bump(normal,vViewPosition,vn(vO*60.),.003);',
    ),
    cartilage: mat(
      env,
      { color: '#cdc6b6', roughness: 0.62, envMapIntensity: 0.6, specularIntensity: 0.35 },
      '',
      '',
    ),
    muscle: mat(
      env,
      {
        color: '#996054',
        roughness: 0.62,
        envMapIntensity: 0.7,
        sheen: 0.3,
        sheenColor: new T.Color('#e6a497'),
        sheenRoughness: 0.5,
      },
      'float fi=vn(vec3(vF.y*26.,vF.x*3.,1.)),fo=vn(vec3(vF.y*11.,vF.x*2.,4.));diffuseColor.rgb*=mix(.74,1.18,fi*.55+fo*.45);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.68,.58),smoothstep(.3,1.,vF.z)*.9);',
      'normal=bump(normal,vViewPosition,vn(vec3(vF.y*26.,vF.x*3.,1.)),.0045);',
    ),
    neckmuscle: mat(
      env,
      { color: '#a94438', roughness: 0.5, envMapIntensity: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.4 },
      'float fi=vn(vec3(vO.x*30.+vO.y*13.,vO.y*3.,vO.z*30.));diffuseColor.rgb*=mix(.7,1.2,fi);',
      'normal=bump(normal,vViewPosition,vn(vec3(vO.x*30.+vO.y*13.,vO.y*3.,vO.z*30.)),.005);',
    ),
    eyemuscle: mat(
      env,
      { color: '#996054', roughness: 0.6, envMapIntensity: 0.6 },
      'diffuseColor.rgb*=mix(.75,1.15,vn(vec3(vO.xy*60.,vO.z*8.)));',
      '',
    ),
    brain: mat(
      env,
      { color: '#dc9a90', roughness: 0.33, envMapIntensity: 0.75, clearcoat: 0.28, clearcoatRoughness: 0.3 },
      'float a=vn(vO*7.);diffuseColor.rgb*=mix(vec3(.90,.82,.82),vec3(1.06,1.03,1.),a);float v=1.-smoothstep(.0,.05,abs(vn(vO*11.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.10,.10),v*.28);',
      'normal=bump(normal,vViewPosition,vn(vO*42.),.004);',
    ),
  };
  for (const d of IM) {
    const g = new T.BufferGeometry(),
      q = new Int16Array(raw.slice(d.p, d.p + d.v * 6).buffer),
      p = new Float32Array(d.v * 3);
    for (let i = 0; i < p.length; i++) p[i] = (q[i] * 4) / 32767;
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setIndex(new T.BufferAttribute(new Uint16Array(raw.slice(d.i, d.i + d.t * 6).buffer), 1));
    g.setAttribute(
      'fb',
      d.u !== undefined
        ? new T.BufferAttribute(raw.slice(d.u, d.u + d.v * 3), 3, true)
        : new T.BufferAttribute(new Uint8Array(d.v * 3), 3, true),
    );
    g.computeVertexNormals();
    const m = new T.Mesh(g, M[d.c]);
    m.castShadow = m.receiveShadow = true;
    m.userData = { n: d.n, c: d.c, at: new T.Vector3(...d.at) };
    out[d.n] = m;
  }
  return { P: out, M };
}

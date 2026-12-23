// Aris's hair. makeHair({env,G,P,HP,i16,u32,pos,n,M,U,loop}) adds it to the head group G.
// Head space: x = his left (viewer's right), y = up, z = forward. 1 unit = 12 cm. Strands and the shadow inside the hair come from hr.bin (gnm/packhair.py); brows and lashes from hd.bin.
import * as T from 'three';
import HR from './data/hair.bin';
import HM from './data/hair.json';
export async function loadHair(gun) {
  const raw = await gun(HR);
  return (k) => {
    const [o, l] = HM.parts[k];
    return raw.slice(o, o + l);
  };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const HU = {
  rim: { value: new T.Vector3(0.64, 0.46, -0.61) },
  rimC: { value: new T.Color(1, 1, 1) },
  amb: { value: new T.Color(1, 1, 1) },
};
export function makeHair({ env, G, P, HP, i16, u32, pos, n, M, U, loop }) {
  const sc = HP('scalp'),
    SP = HM.SP,
    SN = HM.strands,
    W = SP * 64,
    Hh = Math.ceil(SN / 64),
    q = new Int16Array(HP('hair').buffer),
    ao = HP('ao'),
    ky = HP('key'),
    rm = HP('rim'),
    tn = HP('tone'),
    ly = HP('lay'),
    wd = HP('wd');
  const tx = new Float32Array(W * Hh * 4),
    ty = new Uint8Array(W * Hh * 4);
  for (let s = 0; s < SN; s++)
    for (let j = 0; j < SP; j++) {
      const k = (s >> 6) * W + (s & 63) * SP + j,
        i = s * SP + j;
      tx[k * 4] = (q[i * 3] * 4) / 32767;
      tx[k * 4 + 1] = (q[i * 3 + 1] * 4) / 32767;
      tx[k * 4 + 2] = (q[i * 3 + 2] * 4) / 32767;
      ty[k * 4] = ao[i];
      ty[k * 4 + 1] = ky[i];
      ty[k * 4 + 2] = rm[i];
      ty[k * 4 + 3] = 255;
    }
  const HT = new T.DataTexture(tx, W, Hh, T.RGBAFormat, T.FloatType);
  HT.needsUpdate = true;
  const LT = new T.DataTexture(ty, W, Hh, T.RGBAFormat, T.UnsignedByteType);
  LT.needsUpdate = true;
  // Short hairs need fewer segments. Keep the long guide curves intact.
  const ch = 4,
    sp = 0.03;
  const ribbon = (segments) => {
    const v = new Float32Array((segments + 1) * 6),
      id = [];
    for (let i = 0; i <= segments; i++) {
      v.set([-1, i / segments, 0, 1, i / segments, 0], i * 6);
      if (i < segments) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(v, 3));
    g.setIndex(id);
    return g;
  };
  const c = SN * ch,
    at = new Float32Array(c * 4),
    of = new Float32Array(c * 4);
  let sd = 7;
  const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < c; i++) {
    const a = i % SN;
    at.set([a, ly[a] / 255, rn(), wd[a] / 255], i * 4);
    const k = i < SN ? 0 : sp;
    of.set([(rn() - 0.5) * k, (rn() - 0.5) * k, (rn() - 0.5) * k, tn[a] / 255], i * 4);
  }
  const long = [],
    short = [];
  for (let i = 0; i < c; i++) {
    const s = (i % SN) * SP * 3,
      e = s + (SP - 1) * 3;
    ((Math.hypot(q[e] - q[s], q[e + 1] - q[s + 1], q[e + 2] - q[s + 2]) * 4) / 32767 < 0.085
      ? short
      : long
    ).push(i);
  }
  const pickI = (l, segments) => {
    const g = ribbon(segments);
    const a = new Float32Array(l.length * 4),
      o = new Float32Array(l.length * 4);
    l.forEach((i, k) => {
      a.set(at.subarray(i * 4, i * 4 + 4), k * 4);
      o.set(of.subarray(i * 4, i * 4 + 4), k * 4);
    });
    g.setAttribute('at', new T.InstancedBufferAttribute(a, 4));
    g.setAttribute('of', new T.InstancedBufferAttribute(o, 4));
    g.instanceCount = l.length;
    return g;
  };
  const RS = { value: new T.Vector2(1, 1) },
    hair = new T.Group();
  for (const [l, soft] of [
    [long, 0],
    [short, 1],
  ]) {
    const o = new T.Mesh(pickI(l, soft ? 8 : 24), hairMat(HT, LT, SP, U, RS, soft));
    o.frustumCulled = false;
    o.renderOrder = soft;
    hair.add(o);
  }
  hair.material = { uniforms: { rs: RS } };
  G.add(hair);
  /* a dark cap under the long hair: it makes the hair solid and throws its shadow */
  const th = HP('th'),
    cp = new Float32Array(n * 3),
    nn = new T.BufferGeometry();
  nn.setAttribute('position', new T.BufferAttribute(pos, 3));
  nn.setIndex(new T.BufferAttribute(u32('idx'), 1));
  nn.computeVertexNormals();
  const N0 = nn.attributes.normal.array;
  for (let i = 0; i < n; i++) {
    const t = (th[i] / 255) * 0.06,
      k = clamp((t - 0.006) / 0.01, 0, 1),
      d = t * M.S * 0.62 * k - 0.03 * (1 - k);
    for (let c = 0; c < 3; c++) cp[i * 3 + c] = pos[i * 3 + c] + N0[i * 3 + c] * d;
  }
  const src = u32('idx'),
    ki = [],
    ok = (i) => (th[i] / 255) * 0.06 > 0.0045 && sc[i] > 90;
  for (let t = 0; t < src.length; t += 3)
    if (ok(src[t]) && ok(src[t + 1]) && ok(src[t + 2])) ki.push(src[t], src[t + 1], src[t + 2]);
  const cg = new T.BufferGeometry(),
    CL = loop(ki, n);
  cg.setAttribute('position', new T.BufferAttribute(CL.run(cp, 3), 3));
  cg.setIndex(new T.BufferAttribute(CL.idx, 1));
  cg.computeVertexNormals();
  const cap = new T.Mesh(
    cg,
    new T.MeshStandardMaterial({ color: '#040303', roughness: 1, envMapIntensity: 0, side: T.DoubleSide }),
  );
  cap.castShadow = true;
  G.add(cap);
  /* the hair's own shadow on the face: a few thick strands seen only by the light */
  const sg = pickI(long.slice(0, 9000), SP - 1);
  const sm = new T.Mesh(
    sg,
    new T.ShaderMaterial({
      colorWrite: false,
      depthWrite: false,
      vertexShader: 'void main(){gl_Position=vec4(2.,2.,2.,1.);}',
      fragmentShader: 'void main(){discard;}',
    }),
  );
  sm.frustumCulled = false;
  sm.castShadow = true;
  sm.customDepthMaterial = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { HT: { value: HT } },
    defines: { SP: SP + '.' },
    vertexShader: `attribute vec4 at;uniform sampler2D HT;vec3 pt(float i){float s=at.x,j=clamp(i,0.,SP-1.);return texelFetch(HT,ivec2(int(mod(s,64.)*SP+j+.5),int(floor(s/64.))),0).xyz;}void main(){float x=position.y*(SP-1.),i=floor(x);vec3 p=mix(pt(i),pt(i+1.),x-i),t=pt(i+1.)-pt(i)+1e-5;vec4 mv=modelViewMatrix*vec4(p,1.);vec3 tv=normalize((modelViewMatrix*vec4(t,0.)).xyz);mv.xyz+=normalize(cross(tv,vec3(0.,0.,1.)))*position.x*.008*at.w*(1.-.6*position.y);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  });
  G.add(sm);
  hair.userData.sh = sm;
  return { hair, cap, hshadow: sm };
}
function hairMat(HT, LT, SP, U, RS, soft) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      HT: { value: HT },
      LT: { value: LT },
      key: U.key,
      keyC: U.keyC,
      rimD: HU.rim,
      rimC: HU.rimC,
      amb: HU.amb,
      w: { value: 0.00155 },
      soft: { value: soft },
      rs: RS,
    },
    defines: { SP: SP + '.' },
    vertexShader: `attribute vec4 at,of;uniform sampler2D HT,LT;uniform float w,soft;uniform vec2 rs;varying vec3 vT,vP,vC,vL;varying vec4 vK;varying float vS,vA;
 ivec2 ix(float i){float s=at.x,j=clamp(i,0.,SP-1.);return ivec2(int(mod(s,64.)*SP+j+.5),int(floor(s/64.)));}
 vec3 pt(float i){return texelFetch(HT,ix(i),0).xyz;}
 vec3 cr(float u){float x=u*(SP-1.),i=floor(x),f=x-i;vec3 a=pt(i-1.),b=pt(i),c=pt(i+1.),d=pt(i+2.);return .5*((2.*b)+(-a+c)*f+(2.*a-5.*b+4.*c-d)*f*f+(-a+3.*b-3.*c+d)*f*f*f);}
 void main(){float u=position.y,r=at.z;vec3 p=cr(u),t=normalize(cr(min(u+.04,1.))-cr(max(u-.04,0.)));float len=distance(pt(0.),pt(SP-1.));float sh=smoothstep(.04,.30,len);vec3 cn=normalize(pt(0.)-vec3(0.,.22,-.20)),o3=of.xyz;if(soft>.5){o3*=2.7;o3-=cn*dot(o3,cn);}p+=o3*mix(1.,1.-.45*u,sh)+of.zxy*.55*sin(u*7.+r*20.)*u*sh;
 float fly=step(.972,fract(r*91.7))*sh;p+=fly*(of.yzx*3.6*u*u);
 float x=u*(SP-1.),i=floor(x);vL=mix(texelFetch(LT,ix(i),0).xyz,texelFetch(LT,ix(i+1.),0).xyz,x-i);vec4 mv=modelViewMatrix*vec4(p,1.);vec3 tv=normalize((modelViewMatrix*vec4(t,0.)).xyz);vec3 sd=normalize(cross(tv,normalize(mv.xyz)));
 float ww=w*at.w*(.65+.7*r)*mix(1.,.10,pow(u,2.4))*mix(.14,1.,smoothstep(0.,.17,u))*mix(1.,.55,fly);float pxl=-mv.z/(projectionMatrix[1][1]*rs.y*.5);float mn=pxl*.55;float pk=fract(r*57.31+at.x*.6180);vA=ww>=mn?1.:smoothstep(pk-.12,pk+.12,ww/mn);if(soft>.5){
  // Let the fine hairs taper off where the outer copies stray from their roots.
  float front=smoothstep(.17,.38,p.z);
  float fringe=smoothstep(.022,.046,length(o3));
  vA=.85*min(1.,ww/mn)*(1.-front*(.21+.76*fringe));
 }ww=max(ww,mn);mv.xyz+=sd*position.x*ww;vS=position.x;vT=tv;vP=mv.xyz;vK=vec4(at.y,r,u,of.w);vC=(modelViewMatrix*vec4(normalize(p-vec3(0.,.22,-.18)),0.)).xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 key,keyC,rimD,rimC,amb;varying vec3 vT,vP,vC,vL;varying vec4 vK;varying float vS,vA;
 float lobe(vec3 t,vec3 h,float e){float d=dot(t,h);return pow(max(0.,1.-d*d),e*.5);}
 void main(){vec3 t=normalize(vT),v=normalize(-vP),n=normalize(vC);vec3 l=normalize((viewMatrix*vec4(key,0.)).xyz),rl=normalize((viewMatrix*vec4(rimD,0.)).xyz);float r=vK.y,u=vK.z,tone=vK.w,ao=vL.x,ks=vL.y,rs=vL.z;
 // Group highlights by the lock and reserve the coolest sheen for exposed hair.
 float exposed=smoothstep(.40,.94,ao);
 float lock=mix(.75,1.30,tone);
 float silk=(.36+.60*exposed)*lock;
 vec3 base=mix(vec3(.0030,.0027,.0029),vec3(.0068,.0063,.0068),r*.65+tone*.35);float sl=sqrt(max(0.,1.-dot(t,l)*dot(t,l)));
 vec3 tn=normalize(t+n*(.075+(r-.5)*.21+(tone-.5)*.10)),tt=normalize(t-n*(.12+(r-.5)*.40));vec3 h=normalize(l+v);
 vec3 c=base*(amb*(.35+.65*clamp(n.y*.5+.5,0.,1.))*1.75*ao+keyC*sl*.95*ks);
 c+=keyC*vec3(.316,.303,.294)*lobe(tn,h,34.)*.050*ks*(.45+1.10*r*r)*silk;c+=keyC*vec3(.30,.255,.215)*lobe(tt,h,12.)*.019*ks*(.4+1.2*r);
 vec3 up=normalize((viewMatrix*vec4(-.1,1.,.25,0.)).xyz);c+=amb*vec3(.28,.275,.28)*lobe(tn,normalize(up+v),19.)*.026*ao*silk;
 vec3 sl2=normalize((viewMatrix*vec4(.95,.25,.25,0.)).xyz);c+=amb*vec3(.27,.28,.31)*(lobe(tn,normalize(sl2+v),14.)*max(n.x,0.)+lobe(tn,normalize(vec3(-sl2.x,sl2.yz)+v),14.)*max(-n.x,0.))*.050*ao*(.55+.95*r*r)*silk;vec3 rh=normalize(rl+v);c+=rimC*vec3(.42,.424,.44)*(lobe(tn,rh,18.)*.135+.062*pow(clamp(dot(-v,rl)*.5+.5,0.,1.),3.))*rs*rs;
 c*=mix(.77,1.,smoothstep(0.,.16,u));
 // Taper coverage at the root instead of printing black pins on the skin.
 float root=smoothstep(.0,.17,u);
 float coverage=vA*mix(.34,1.,root);
 gl_FragColor=vec4(c,coverage);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    ...(soft
      ? { transparent: true, depthWrite: false }
      : {
          transparent: false,
          alphaToCoverage: true,
          blending: T.CustomBlending,
          blendSrc: T.OneFactor,
          blendDst: T.ZeroFactor,
          blendSrcAlpha: T.ZeroFactor,
          blendDstAlpha: T.OneFactor,
        }),
  });
}

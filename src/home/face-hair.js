// brows and lashes: thin hairs whose roots ride the face muscles
import * as T from 'three';
export function makeFaceHair({ env, G, P, i16, M, U, W }) {
  const SP = M.SP,
    SN = M.strands,
    NS = M.shapes.length,
    q = i16('hair'),
    kd = P('kind'),
    ly = P('lay');
  const tex = (d, w, h) => {
      const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.FloatType);
      t.needsUpdate = true;
      return t;
    },
    WW = SP * 64,
    Hh = Math.ceil(SN / 64),
    tx = new Float32Array(WW * Hh * 4);
  for (let s = 0; s < SN; s++)
    for (let j = 0; j < SP; j++) {
      const o = ((s >> 6) * WW + (s & 63) * SP + j) * 4,
        i = (s * SP + j) * 3;
      for (let c = 0; c < 3; c++) tx[o + c] = (q[i + c] * 4) / 32767;
    }
  const hs = i16('hshapes'),
    RW = Math.ceil(SN / 1024),
    sx = new Float32Array(1024 * RW * NS * 4);
  for (let k = 0; k < NS; k++)
    for (let s = 0; s < SN; s++)
      for (let c = 0; c < 3; c++)
        sx[((k * RW + (s >> 10)) * 1024 + (s & 1023)) * 4 + c] =
          ((hs[(k * SN + s) * 3 + c] * 0.03) / 32767) * M.S;
  const HT = tex(tx, WW, Hh),
    ST = tex(sx, 1024, NS * RW);
  const strand = (a, b, o) => {
    const SG = 8,
      ig = new T.InstancedBufferGeometry(),
      v = new Float32Array((SG + 1) * 6),
      id = [];
    for (let i = 0; i <= SG; i++) {
      v.set([-1, i / SG, 0, 1, i / SG, 0], i * 6);
      if (i < SG) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    ig.setAttribute('position', new T.BufferAttribute(v, 3));
    ig.setIndex(id);
    const at = new Float32Array((b - a) * 4);
    for (let i = 0; i < b - a; i++) {
      const root = (a + i) * SP * 3;
      // The beard sample extends across the lobes. Fade it out behind the jaw.
      const ear = kd[a + i] === 3 && (q[root + 2] * 4) / 32767 < -0.105;
      const fade = ear ? 1 - T.MathUtils.smoothstep((Math.abs(q[root]) * 4) / 32767, 0.545, 0.595) : 1;
      at.set([a + i, ly[a + i] / 255, ((i * 7919) % 997) / 997, fade], i * 4);
    }
    ig.setAttribute('at', new T.InstancedBufferAttribute(at, 4));
    ig.instanceCount = b - a;
    const m = new T.Mesh(ig, faceHairMat(env, HT, ST, o, M, U, W));
    m.frustumCulled = false;
    m.renderOrder = 2;
    G.add(m);
    return m;
  };
  let b2 = 0;
  while (kd[b2] == 1) b2++;
  let b3 = b2;
  while (b3 < SN && kd[b3] == 2) b3++;
  return {
    brow: strand(0, b2, { w: 0.00066, flat: 1, soft: 0.36 }),
    lash: strand(b2, b3, { w: 0.00105, flat: 2, soft: 0.95 }),
    stub: strand(b3, SN, { w: 0.00052, flat: 1, soft: 0.34 }),
  };
}
function faceHairMat(env, HT, ST, o, M, U, W) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      HT: { value: HT },
      ST: { value: ST },
      W,
      key: U.key,
      keyC: U.keyC,
      w: { value: o.w },
      rs: { value: new T.Vector2(1, 1) },
      flat_: { value: o.flat || 0 },
      soft: { value: o.soft || 1 },
    },
    defines: { SP: M.SP + '.', NS: M.shapes.length, RW: Math.ceil(M.strands / 1024) },
    vertexShader: `attribute vec4 at;uniform sampler2D ST;uniform float W[NS];uniform sampler2D HT;uniform float w,flat_,soft;uniform vec2 rs;varying vec3 vT,vP,vC;varying float vS,vL,vR,vA;
 vec3 pt(float i){float s=at.x,j=clamp(i,0.,SP-1.);return texelFetch(HT,ivec2(int(mod(s,64.)*SP+j+.5),int(floor(s/64.))),0).xyz;}
 vec3 cr(float u){float x=u*(SP-1.),i=floor(x),f=x-i;vec3 a=pt(i-1.),b=pt(i),c=pt(i+1.),d=pt(i+2.);return .5*((2.*b)+(-a+c)*f+(2.*a-5.*b+4.*c-d)*f*f+(-a+3.*b-3.*c+d)*f*f*f);}
 void main(){float u=position.y;vec3 p=cr(u),t=normalize(cr(min(u+.04,1.))-cr(max(u-.04,0.)));for(int k=0;k<NS;k++)if(abs(W[k])>.001)p+=texelFetch(ST,ivec2(int(at.x+.5)&1023,k*RW+(int(at.x+.5)>>10)),0).xyz*W[k];if(flat_>1.5){/* lashes hang down and forward when the lid is shut */float cl=smoothstep(.15,.95,p.x>0.?W[0]:W[1]),an=-1.05*cl,s_=sin(an),c_=cos(an);vec3 d=cr(u)-pt(0.),b=p-d;d*=1.+.75*cl;d=vec3(d.x,c_*d.y+s_*d.z,-s_*d.y+c_*d.z);p=b+d;t=vec3(t.x,c_*t.y+s_*t.z,-s_*t.y+c_*t.z);}vec4 mv=modelViewMatrix*vec4(p,1.);vec3 tv=normalize((modelViewMatrix*vec4(t,0.)).xyz);vec3 sd=normalize(cross(tv,normalize(mv.xyz)));
 float ww=w*at.w*(.7+.6*at.z)*mix(1.,.12,pow(u,2.2))*mix(.55,1.,smoothstep(0.,.12,u));float pxl=-mv.z/(projectionMatrix[1][1]*rs.y*.5);float mn=pxl*.62;float pk=fract(at.z*57.31+at.x*.6180);vA=soft*min(1.,ww/mn)*(1.-.35*u);ww=max(ww,mn);mv.xyz+=sd*position.x*ww;vS=position.x;vT=tv;vP=mv.xyz;vL=at.y;vR=at.z;vC=(modelViewMatrix*vec4(normalize(p-vec3(0.,.25,-.15)),0.)).xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform vec3 key,keyC;uniform float flat_;varying vec3 vT,vP,vC;varying float vS,vL,vR,vA;
 float lobe(vec3 t,vec3 h,float e){float d=dot(t,h);return pow(sqrt(max(0.,1.-d*d)),e);}
 void main(){vec3 t=normalize(vT),v=normalize(-vP),n=normalize(vC);n=normalize(n+cross(t,v)*vS*.35);vec3 l=normalize((viewMatrix*vec4(key,0.)).xyz);vec3 h=normalize(l+v);float dep=mix(.14,1.,pow(vL,1.8)),wr=clamp(dot(n,l)*.7+.42,0.,1.);
 vec3 ts=normalize(t+n*(.10+(vR-.5)*.20)),t2=normalize(t-n*(.16+(vR-.5)*.24));vec3 base=mix(vec3(.0052,.0047,.0050),vec3(.0125,.0100,.0098),vR);
 vec3 c=base*(.75+wr*1.9)*dep;c+=keyC*vec3(.29,.31,.36)*lobe(ts,h,80.)*.17*wr*dep;c+=keyC*vec3(.22,.18,.165)*lobe(t2,h,22.)*.045*wr*dep;
 vec3 up=normalize((viewMatrix*vec4(.1,1.,.15,0.)).xyz),h2=normalize(up+v);c+=vec3(.20,.22,.26)*lobe(ts,h2,48.)*.15*clamp(dot(n,up)*.6+.4,0.,1.)*dep;vec3 rim=normalize((viewMatrix*vec4(.8,.35,-.7,0.)).xyz);c+=vec3(.42,.40,.38)*lobe(ts,normalize(rim+v),30.)*.16*clamp(dot(n,rim)+.15,0.,1.)*dep;
 if(flat_>.5){c=flat_>1.5?base:mix(vec3(.0036,.0029,.0027),vec3(.0075,.0058,.0050),vR)*(.6+.6*wr)+keyC*.008*lobe(ts,h,40.);}gl_FragColor=vec4(c,vA*(1.-.55*vS*vS));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending,
  });
}

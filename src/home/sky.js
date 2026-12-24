// What stands behind him: the hills of old Greece at sunset, and the same hills at night when the statue has become Aris.
// Everything is measured from the middle of his head, in units of which `far` (opening.js) fill the screen's height, so the film and the live scene agree on it
// on every screen. An upright screen has its own arrangement: the hills are lower and the temple stands beside his neck.
// uniforms: e where night has come to (from the right, a share of the width), as the screen's shape, hc the middle of his head,
// far how many units the screen is high, tall 1 for an upright one, tm seconds, look where he looks, ring the flash when the
// brain lands, box the part of the screen that is drawn, hills their outlines.
// Nothing with a shape may come from fract(sin(x) * 43758.5): every graphics card rounds that its own way, and the live scene
// would stand before other hills than the film.
import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat } from 'three';

/* the outlines, far to near: how far along each one starts, and its bumps from wide to narrow, [first, heights as hex] */
const HILLS = [
  [31, [0, '981062d9f68b3953'], [1, 'bfafcb0d143d7cd0a4b1d4797d0478bf08'], [4, '8a04918de3d3d52333d000a3b0e4af1c3e311a7ffbc7685db6567c8cd8156fd34099a3142a1e4b4b1580']],
  [12, [-2, '9aa7f50f0c9004'], [-6, '050d7146313f0a80530bfe658bb05d62a9b2'], [-14, '3e1d365c4ee7a510815a3430972cacbfafcb0d143d7cd0a4b1d4797d0478bf087a88d2cb086f53765765']],
  [57, [4, 'f815c07df7194a'], [11, 'd2e27665caac3008da80cc4eb6ed0169ae'], [29, '5ab7f4e7bfcb0136aa38ae472e70643448226f2902193d5b56fac14364b4e14450d602f125e21b12e599']],
];
const FROM = -26,
  WIDE = 42,
  STEPS = 672;
const height = ([along, ...bumps], x) =>
  bumps.reduce((sum, [first, hex], k) => {
    const at = (x + along) * [0.13, 0.36, 0.95][k],
      i = Math.floor(at),
      f = at - i,
      h = (n) => parseInt(hex.substr(2 * (n - first), 2) || '80', 16) / 255;
    return sum + (h(i) + (h(i + 1) - h(i)) * f * f * (3 - 2 * f)) * [2.4, 0.8, 0.16][k];
  }, 0);
export const outlines = () => {
  const t = new DataTexture(
    Uint16Array.from({ length: STEPS * 3 }, (_, i) =>
      DataUtils.toHalfFloat(height(HILLS[(i / STEPS) | 0], FROM + ((i % STEPS) + 0.5) * (WIDE / STEPS)) - 1.7),
    ),
    STEPS,
    3,
    RedFormat,
    HalfFloatType,
  );
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
};
const C = (hex) => `vec3(${[1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join()})`;
/* day, night */
const mixed = (day, night) => `mix(${C(day)},${C(night)},n)`;
export const vertexShader =
  'varying vec2 u;uniform vec4 box;void main(){u=uv*box.zw+box.xy;gl_Position=vec4(position.xy,1.,1.);}';
export const fragmentShader = `varying vec2 u;uniform vec2 hc,look;uniform float e,as,far,tall,tm,ring;uniform highp sampler2D hills;
float px; /* one pixel */
float h1(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);return float(((q.x^q.y)*1597334673u)>>8)/16777216.;}
float on(float d){return smoothstep(-px*.7,px*.7,d);}
float hill(float x,float n){return textureLod(hills,vec2((x-(${FROM.toFixed(1)}))/${WIDE.toFixed(1)},(n+.5)/3.),0.).r+1.7;}
/* a cypress: x from its trunk, y from the ground, h its height */
float tree(vec2 p,float h){float t=clamp(p.y/h,0.,1.);return on(h*.115*pow(max(0.,sin(3.1416*pow(t,.62))),.8)-abs(p.x))*on(p.y)*on(h-p.y);}
vec3 temple(vec3 col,vec2 p,vec3 stone,vec3 light){
  float W=.86,B=.8,x=abs(p.x);
  col=mix(col,light,on(W-.05-x)*on(p.y)*on(B-p.y));
  float s=on(W+.12-x)*on(p.y+1.2)*on(.07-p.y);
  s=max(s,on(W-x)*on(p.y)*on(B-p.y)*on(.078-abs(fract((p.x+W)/(2.*W)*6.)-.5)*(2.*W)/6.));
  s=max(s,on(W+.08-x)*on(p.y-B)*on(B+.13-p.y));
  s=max(s,on(p.y-B-.13)*on((W+.12-x)*.3-(p.y-B-.13)));
  return mix(col,stone,s);
}
void main(){
  /* the edge between day and night is soft, and leans */
  float n=smoothstep(e-.42,e+.42,u.x+(u.y-.5)*.30);
  vec2 p=(u-hc)*vec2(as,1.)*far;px=max(length(vec2(dFdx(p.x),dFdy(p.x))),1e-4);
  /* sun, then moon, in flat rings */
  vec2 q=p-mix(vec2(0.,.3),vec2(0.,.42),tall)+look*.05;
  float r=length(q),R=mix(3.15,2.55,tall),
    k=floor(clamp((r-R*.62)/mix(10.6,6.6,tall),0.,1.)*7.)/6.;
  vec3 day=mix(${C('#ff8f3a')},${C('#e8330c')},pow(k,.5)),night=mix(${C('#2b428a')},${C('#101a3b')},pow(k,.6));
  vec2 g=(p+look*.02)*1.9,id=floor(g),f=fract(g)-.5-(vec2(h1(id),h1(id+9.))-.5)*.7;
  float size=(.02+.06*pow(h1(id+3.),3.))/1.9,shine=.6+.4*sin(tm*1.6+h1(id)*40.);
  night=mix(night,${C('#fff3e4')},step(.6,h1(id+5.))*on(size-length(f)/1.9)*shine*step(R+.3,r));
  day=mix(day,${C('#ffdca6')},on(R-r));night=mix(night,${C('#fff3e4')},on(R-r));
  vec3 col=mix(day,night,n);
  /* three hills, the near ones moving more */
  float low=mix(-.4,-1.05,tall),x1=p.x+look.x*.09,x2=p.x+look.x*.16,x3=p.x+look.x*.26,
    y1=p.y+look.y*.05-low,y2=p.y+look.y*.08-low,y3=p.y+look.y*.12-low;
  col=mix(col,${mixed('#d02c0d', '#23377a')},on(hill(x1,0.)-3.35-y1));
  vec3 near=${mixed('#94190a', '#182657')},dark=${mixed('#7d1408', '#0e1840')};
  float tx=mix(-4.85,-2.2,tall),cx=mix(3.7,2.5,tall),gap=mix(.62,.5,tall);
  #define H2(x) (hill(x,1.)-3.75)
  col=mix(col,dark,max(tree(vec2(x2-cx,y2-H2(cx)+.1),2.1),max(tree(vec2(x2-cx-gap,y2-H2(cx+gap)+.1),1.55),tree(vec2(x2-cx+gap*.9,y2-H2(cx-gap*.9)+.1),1.2))));
  col=temple(col,vec2(x2-tx,y2-H2(tx)-.1)*mix(1.,1.32,tall),dark,${mixed('#ffb45e', '#ff6a2e')});
  col=mix(col,near,on(H2(x2)-y2));
  col=mix(col,${mixed('#560e06', '#0b1230')},on(hill(x3,2.)-5.15-y3));
  /* the brain lands */
  vec2 d=p/far;float w=length(d)-ring*1.15;
  col+=(1.-col)*.55*(1.-ring)*(1.-ring)*step(.001,ring)*(exp(-w*w*90.)+.5*exp(-dot(d,d)*7.));
  /* a breath of grain, or the film shows steps in the soft edge */
  gl_FragColor=vec4(col+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);
}`;

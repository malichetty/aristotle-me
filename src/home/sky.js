// What stands behind him: the hills of old Greece at sunset, and the same hills at night when the statue has become Aris.
// Everything is measured from the middle of his head, in the unit --s (opening.js), so the film and the live scene agree on it
// on every screen. An upright screen has its own arrangement: the hills are lower and the temple stands beside his neck.
// uniforms: e where night has come to (from the right, a share of the width), as the screen's shape, hc the middle of his head,
// far how many units the screen is high, tall 1 for an upright one, tm seconds, look where he looks, ring the flash when the
// brain lands, box the part of the screen that is drawn.
const C = (hex) => `vec3(${[1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join()})`;
/* day, night */
const mixed = (day, night) => `mix(${C(day)},${C(night)},n)`;
export const vertexShader =
  'varying vec2 u;uniform vec4 box;void main(){u=uv*box.zw+box.xy;gl_Position=vec4(position.xy,1.,1.);}';
export const fragmentShader = `varying vec2 u;uniform vec2 hc,look;uniform float e,as,far,tall,tm,ring;
float px; /* one pixel */
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(float x,float s){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(vec2(i,s)),h1(vec2(i+1.,s)),f);}
float on(float d){return smoothstep(-px*.7,px*.7,d);}
float hill(float x,float s){return ns(x*.13,s)*2.4+ns(x*.36,s+7.)*.8+ns(x*.95,s+3.)*.16;}
/* a cypress: x from its trunk, y from the ground, h its height */
float tree(vec2 p,float h){float t=clamp(p.y/h,0.,1.);return on(h*.115*pow(sin(3.1416*pow(t,.62)),.8)-abs(p.x))*on(p.y)*on(h-p.y);}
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
  vec3 day=mix(${C('#ff9a45')},${C('#e8330c')},pow(k,.62)),night=mix(${C('#2b428a')},${C('#101a3b')},pow(k,.6));
  vec2 g=(p+look*.02)*1.9,id=floor(g),f=fract(g)-.5-(vec2(h1(id),h1(id+9.))-.5)*.7;
  float size=(.02+.06*pow(h1(id+3.),3.))/1.9,shine=.6+.4*sin(tm*1.6+h1(id)*40.);
  night=mix(night,${C('#fff3e4')},step(.6,h1(id+5.))*on(size-length(f)/1.9)*shine*step(R+.3,r));
  day=mix(day,${C('#ffdca6')},on(R-r));night=mix(night,${C('#fff3e4')},on(R-r));
  vec3 col=mix(day,night,n);
  /* three hills, the near ones moving more */
  float low=mix(-.4,-1.05,tall),x1=p.x+look.x*.09,x2=p.x+look.x*.16,x3=p.x+look.x*.26,
    y1=p.y+look.y*.05-low,y2=p.y+look.y*.08-low,y3=p.y+look.y*.12-low;
  col=mix(col,${mixed('#d02c0d', '#23377a')},on(hill(x1+31.,1.)-3.35-y1));
  vec3 near=${mixed('#94190a', '#182657')},dark=${mixed('#7d1408', '#0e1840')};
  float tx=mix(-4.4,-2.36,tall),cx=mix(3.7,2.5,tall),gap=mix(.62,.5,tall);
  #define H2(x) (hill((x)+12.,5.)-3.75)
  col=mix(col,dark,max(tree(vec2(x2-cx,y2-H2(cx)+.1),2.1),max(tree(vec2(x2-cx-gap,y2-H2(cx+gap)+.1),1.55),tree(vec2(x2-cx+gap*.9,y2-H2(cx-gap*.9)+.1),1.2))));
  col=temple(col,vec2(x2-tx,y2-H2(tx)-.1)*mix(1.,1.2,tall),dark,${mixed('#ffb45e', '#ff6a2e')});
  col=mix(col,near,on(H2(x2)-y2));
  col=mix(col,${mixed('#560e06', '#0b1230')},on(hill(x3+57.,9.)-5.15-y3));
  /* the brain lands */
  vec2 d=p/far;float w=length(d)-ring*1.15;
  col+=(1.-col)*.55*(1.-ring)*(1.-ring)*step(.001,ring)*(exp(-w*w*90.)+.5*exp(-dot(d,d)*7.));
  /* a breath of grain, or the film shows steps in the soft edge */
  gl_FragColor=vec4(col+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);
}`;

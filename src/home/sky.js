// What stands behind him: flat rings of light around his head, orange for the statue, night blue when it has become Aris.
// Everything is measured from the middle of his head, in units of which `far` (opening.js) fill the screen's height, so the film and the live scene agree on it
// on every screen. An upright screen has smaller rings.
// uniforms: e where night has come to (from the right, a share of the width), as the screen's shape, hc the middle of his head,
// far how many units the screen is high, tall 1 for an upright one, look where he looks, ring the flash when the
// brain lands, box the part of the screen that is drawn.
const C = (hex) => `vec3(${[1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4)).join()})`;
export const vertexShader =
  'varying vec2 u;uniform vec4 box;void main(){u=uv*box.zw+box.xy;gl_Position=vec4(position.xy,1.,1.);}';
export const fragmentShader = `varying vec2 u;uniform vec2 hc,look;uniform float e,as,far,tall,ring;
void main(){
  /* the edge between day and night is soft, and leans */
  float n=smoothstep(e-.42,e+.42,u.x+(u.y-.5)*.30);
  vec2 p=(u-hc)*vec2(as,1.)*far;
  vec2 q=p-mix(vec2(0.,.3),vec2(0.,.42),tall)+look*.05;
  float r=length(q),R=mix(3.15,2.55,tall),
    k=floor(clamp((r-R*.62)/mix(10.6,6.6,tall),0.,1.)*7.)/6.;
  vec3 day=mix(${C('#ff8f3a')},${C('#e8330c')},pow(k,.5)),night=mix(${C('#2b428a')},${C('#101a3b')},pow(k,.6));
  vec3 col=mix(day,night,n);
  /* the brain lands */
  vec2 d=p/far;float w=length(d)-ring*1.15;
  col+=(1.-col)*.55*(1.-ring)*(1.-ring)*step(.001,ring)*(exp(-w*w*90.)+.5*exp(-dot(d,d)*7.));
  /* a breath of grain, or the film shows steps in the soft edge */
  gl_FragColor=vec4(col+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);
}`;

// Santa crosses the night behind him, before the moon. Drawn right after the sky (sky.js) and measured like it, in units from the
// middle of his head, so he stands in front of both on every screen.
import * as T from 'three';
import { WIDE, HIGH, HIM, sleigh, him } from './sleigh.js';
const STEPS = 12,
  ACROSS = 3,
  DOWN = STEPS / ACROSS,
  SHARP = 1.5 /* picture pixels per drawn one */,
  FIRST = 1.6 /* seconds until he comes */,
  AGAIN = 26 /* and until he comes back */,
  SPARKS = 72,
  LEAPS = 1.9 /* a second */,
  WAVES = 5 /* leaps: he looks up, waves three times and takes the reins again */;
/* flat and in place. Not "transparent", or three would draw them over his face */
const paint = (uniforms, vertexShader, fragmentShader) =>
  new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms,
    vertexShader: `uniform vec2 hc,far;vec4 at(vec2 p){return vec4((hc+p/far)*2.-1.,0.,1.);}${vertexShader}`,
    fragmentShader,
  });
export const makeSanta = () => {
  const c = document.createElement('canvas');
  c.width = WIDE * SHARP * ACROSS;
  c.height = HIGH * SHARP * DOWN;
  const g = c.getContext('2d');
  for (let i = 0; i < STEPS; i++) {
    g.setTransform(SHARP, 0, 0, SHARP, (i % ACROSS) * WIDE * SHARP, Math.floor(i / ACROSS) * HIGH * SHARP);
    sleigh(g, i / STEPS);
  }
  /* him: a row for each of driving, looking up, waving and turning back */
  const c2 = document.createElement('canvas'),
    [hx, hy, hw, hh] = HIM;
  c2.width = hw * SHARP * STEPS;
  c2.height = hh * SHARP * 4;
  const g2 = c2.getContext('2d');
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < STEPS; i++) {
      g2.setTransform(SHARP, 0, 0, SHARP, (i * hw - hx) * SHARP, (row * hh - hy) * SHARP);
      him(g2, i / STEPS, [0, i / STEPS, 1, 1 - i / STEPS][row]);
    }
  const [map, map2] = [c, c2].map((c) => {
    const map = new T.CanvasTexture(c);
    map.premultiplyAlpha = true;
    map.anisotropy = 4;
    return map;
  });
  const seen = { hc: { value: new T.Vector2() }, far: { value: new T.Vector2() } },
    santa = new T.Mesh(
      new T.PlaneGeometry(1, HIGH / WIDE),
      paint(
        { ...seen, map: { value: map }, him: { value: map2 }, row: { value: 0 }, leap: { value: 0 }, pos: { value: new T.Vector2() }, turn: { value: 0 }, size: { value: 1 } },
        `varying vec2 v,w;uniform vec2 pos;uniform float turn,size,leap;
        void main(){float s=sin(turn),c=cos(turn);
        v=(uv+vec2(mod(leap,${ACROSS}.),${DOWN - 1}.-floor(leap/${ACROSS}.)))/vec2(${ACROSS}.,${DOWN}.);
        w=(vec2(uv.x,1.-uv.y)*vec2(${WIDE}.,${HIGH}.)-vec2(${hx}.,${hy}.))/vec2(${hw}.,${hh}.);
        gl_Position=at(pos+mat2(c,s,-s,c)*position.xy*size);}`,
        `varying vec2 v,w;uniform sampler2D map,him;uniform float leap,row;void main(){vec4 c=texture2D(map,v),
        h=texture2D(him,vec2((w.x+leap)/${STEPS}.,1.-(w.y+row)/4.));vec2 i=step(0.,w)*step(w,vec2(1.));
        gl_FragColor=mix(c,h+c*(1.-h.a),i.x*i.y);}`,
      ),
    ),
    dust = new T.BufferGeometry(),
    spark = new Float32Array(SPARKS * 4);
  dust.setAttribute('position', new T.BufferAttribute(new Float32Array(SPARKS * 3), 3));
  dust.setAttribute('spark', new T.BufferAttribute(spark, 4));
  const trail = new T.Points(
    dust,
    paint(
      { ...seen, high: { value: 1 } },
      'attribute vec4 spark;varying float a;uniform float high;void main(){a=spark.w;gl_Position=at(spark.xy);gl_PointSize=spark.z*high;}',
      `varying float a;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;
      float s=clamp(1.-pow(pow(p.x,.5)+pow(p.y,.5),2.),0.,1.);s=min(1.,s*7.)*a;gl_FragColor=vec4(1.,.82,.5,1.)*s;}`,
    ),
  );
  santa.renderOrder = -8;
  trail.renderOrder = -9;
  santa.frustumCulled = trail.frustumCulled = false;
  const all = new T.Group();
  all.add(santa, trail);
  let time = -FIRST;
  /* where the sleigh is, for whoever looks at it, whether any of it is on the screen, and whether he has waved */
  const at = { x: 0, y: 0, shows: false, waved: false };
  /* where he is when he has come k of the way: a bow over the words, behind his head and away under the sound button.
     On an upright screen over the top of his head, or there is too little of him to see */
  const way = (k, S) => {
    const x = -S.left - S.size * 0.6 + (S.left + S.right + S.size * 1.2) * k;
    return [x, S.top - S.bow * ((x - S.over) / S.left) ** 2 + 0.09 * Math.sin(k * 19)];
  };
  return {
    all,
    at,
    /* is he on his way, so that every picture counts */
    get flies() {
      return time > 0 && all.visible;
    },
    /* the film plays again: he comes like the first time */
    wait() {
      time = -FIRST;
      all.visible = at.shows = at.waved = false;
    },
    /* sky: the uniforms of sky.js. high: the picture's height in pixels */
    move(dt, sky, high) {
      time += dt;
      const units = sky.far.value,
        wide = units * sky.as.value,
        tall = sky.tall.value,
        left = sky.hc.value.x * wide,
        S = {
          left,
          right: (1 - sky.hc.value.x) * wide,
          size: tall ? 3.1 : 3.9,
          top: tall ? 2.65 : 2.75,
          over: tall ? 0.5 : -3.4,
          bow: tall ? 1.1 : 1.2,
          /* where he looks up to wave: once he is on the screen, and done before the hair hides him. An upright screen shows him
             all the way */
          wave: tall ? -1.6 : Math.max(-8.6, 1.4 - left),
        },
        last = tall ? 7.5 : 9.5,
        k = time / last;
      if (time > last + 2) time = -AGAIN;
      all.visible = time > 0;
      at.shows = at.waved = false;
      if (time <= 0) return;
      seen.hc.value.copy(sky.hc.value);
      seen.far.value.set(wide, units);
      const u = santa.material.uniforms,
        [x, y] = way(k, S),
        [x2, y2] = way(k + 0.01, S);
      at.x = x;
      at.y = y;
      at.shows = x > -S.left - S.size * 0.35 && x < S.right + S.size * 0.35;
      u.pos.value.set(x, y);
      u.turn.value = Math.atan2(y2 - y, x2 - x) * 0.9;
      u.size.value = S.size;
      u.leap.value = Math.floor(time * LEAPS * STEPS) % STEPS;
      const from = (last * (S.wave + S.left + S.size * 0.6)) / (S.left + S.right + S.size * 1.2),
        leap = Math.floor(time * LEAPS) - Math.round(from * LEAPS);
      u.row.value = leap < 0 || leap >= WAVES ? 0 : leap == 0 ? 1 : leap < WAVES - 1 ? 2 : 3;
      at.waved = leap > 0;
      trail.material.uniforms.high.value = high / units;
      /* each spark leaves the sleigh, hangs a moment, sinks and goes out */
      for (let i = 0; i < SPARKS; i++) {
        const every = 1.7,
          born = Math.floor(time / every - i / SPARKS) * every + (i / SPARKS) * every,
          age = time - born,
          r = (n) => {
            const h = Math.sin(i * 127.1 + Math.round(born * 60) * 0.37 + n * 311.7) * 43758.5453;
            return h - Math.floor(h);
          },
          [bx, by] = way(born / last, S),
          on = born > 0 && born < last ? Math.min(1, 1.9 * (1 - age / every), age * 9) : 0;
        spark.set(
          [
            bx - S.size * (0.3 + 0.18 * r(1)),
            by - S.size * (0.02 + 0.2 * r(2)) - 0.16 * age * age,
            (0.12 + 0.24 * r(3) ** 2) * (S.size / 3.4),
            on * (0.78 + 0.22 * Math.sin(age * 14 + i)),
          ],
          i * 4,
        );
      }
      dust.attributes.spark.needsUpdate = true;
    },
  };
};

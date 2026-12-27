// Santa, his sleigh and two reindeer, drawn flat like the cypresses. One picture is WIDE by HIGH; step goes from 0 to 1 through
// one leap of the reindeer. santa.js puts the pictures side by side and lets them fly. Santa's head and arm are pictures of their
// own, HIM (left, top, width, height), because he waves.
export const WIDE = 460,
  HIGH = 200,
  HIM = [52, 14, 100, 100];
const COAT = '#c07a45',
  FAR = '#9a5c33',
  RED = '#ff4a1f',
  CREAM = '#fff3e4',
  GOLD = '#ffc56b',
  INK = '#1a0a05';
const line = (g, color, width, ...parts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke(new Path2D(parts.join(' ')));
};
const shape = (g, color, d) => {
  g.fillStyle = color;
  g.fill(new Path2D(d));
};
const dot = (g, color, x, y, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
};
/* a leg swings from its hip and folds at the knee as it comes forward */
const leg = (g, color, x, y, swing, fold) => {
  const kx = x + Math.sin(swing) * 21,
    ky = y + Math.cos(swing) * 21,
    a = swing - fold;
  line(g, color, 8, `M${x} ${y}L${kx} ${ky}`);
  line(g, color, 5, `M${kx} ${ky}L${kx + Math.sin(a) * 23} ${ky + Math.cos(a) * 23}`);
};
const deer = (g, x, y, step, color, nose) => {
  const a = step * Math.PI * 2,
    front = (k) => leg(g, k ? color : FAR, 27 + k * 5, 0, 0.55 + 0.75 * Math.sin(a + k * 0.5), 0.75 - 0.7 * Math.sin(a + k * 0.5)),
    back = (k) => leg(g, k ? color : FAR, -36 + k * 4, 0, -0.35 - 0.7 * Math.sin(a + k * 0.5), 0.55 + 0.35 * Math.cos(a + k * 0.5));
  g.save();
  g.translate(x, y);
  g.rotate(-0.05 * Math.sin(a));
  front(0);
  back(0);
  /* antlers */
  for (const [c, dx] of [
    [FAR, 6],
    [GOLD, 0],
  ])
    line(
      g,
      c,
      4,
      `M${46 + dx} -60C${44 + dx} -72 ${34 + dx} -76 ${31 + dx} -94M${40 + dx} -74C${46 + dx} -78 ${49 + dx} -84 ${49 + dx} -92M${34 + dx} -82C${29 + dx} -82 ${24 + dx} -84 ${21 + dx} -90`,
    );
  shape(g, CREAM, 'M-46 -12C-56 -14 -61 -22 -58 -29C-50 -27 -44 -22 -42 -14Z');
  shape(
    g,
    color,
    'M-47 -8C-46 -23 -28 -25 -12 -22C4 -19 18 -20 26 -28C32 -35 35 -45 38 -55C41 -63 50 -66 56 -62C62 -58 70 -53 75 -48C78 -44 75 -39 69 -39C62 -39 58 -40 55 -36C51 -27 50 -10 43 0C37 9 22 9 8 7C-8 5 -20 8 -32 7C-43 6 -48 0 -47 -8Z',
  );
  shape(g, FAR, 'M42 -59C33 -62 27 -60 23 -54C30 -50 38 -51 43 -54Z');
  dot(g, INK, 58, -53, 2.6);
  dot(g, nose ? RED : INK, 75, -45, nose ? 6 : 4);
  /* the harness */
  line(g, RED, 6, 'M27 -29C33 -20 41 -14 48 -14');
  line(g, RED, 6, 'M8 -21C11 -10 11 -2 8 7');
  dot(g, GOLD, 40, -13, 4.5);
  front(1);
  back(1);
  g.restore();
};
const rock = (step) => 2 * Math.sin(step * Math.PI * 2 + 2);
export const sleigh = (g, step) => {
  const bob = (k) => 5 * Math.sin((step + k) * Math.PI * 2);
  g.lineCap = g.lineJoin = 'round';
  /* the reins */
  const near = 118 + bob(0.1),
    far = 100 + bob(0.45);
  line(g, GOLD, 2.6, `M112 100C150 118 190 ${near + 6} 262 ${near - 16}M112 100C170 96 260 ${far + 4} 352 ${far - 16}`);
  deer(g, 372, far, step + 0.35, COAT, true);
  deer(g, 262, near, step, COAT, false);
  /* the sleigh: the sack, Santa, the box, the runner */
  g.save();
  g.translate(0, rock(step));
  shape(g, '#e2a867', 'M22 116C8 92 14 62 36 56C32 50 34 44 40 44C46 47 52 47 58 44C64 45 64 51 59 56C76 64 80 92 72 116Z');
  line(g, RED, 5, 'M37 56C44 59 52 59 59 56');
  shape(g, RED, 'M66 122C62 94 72 76 90 74C108 74 118 92 116 122Z');
  shape(g, INK, 'M66 106L117 106L117 113L66 113Z');
  shape(g, '#a81d06', 'M8 84C20 82 24 98 34 104C60 112 92 112 112 110C132 108 136 96 148 92C156 90 160 98 154 104C142 112 144 132 124 140L40 140C16 136 14 108 8 84Z');
  line(g, GOLD, 6, 'M9 85C20 84 24 98 34 104C60 112 92 112 112 110C132 108 136 96 148 92');
  line(g, GOLD, 5, 'M48 141L44 158M112 141L116 158');
  line(g, GOLD, 6, 'M12 158L140 158C162 158 168 138 154 134');
  g.restore();
};
/* his head and arm. up: 0 he drives, 1 he looks at us and waves, once in every leap */
export const him = (g, step, up) => {
  const k = up * up * (3 - 2 * up),
    to = (a, b) => a + (b - a) * k,
    wave = Math.sin(step * Math.PI * 2) * k,
    elbow = [to(102, 123), to(99, 84)],
    hand = [to(114, 130 + 11 * wave), to(101, 55 + 2 * Math.abs(wave))];
  g.save();
  g.translate(0, rock(step));
  g.lineCap = g.lineJoin = 'round';
  line(g, RED, 13, `M${to(92, 101)} 88Q${elbow} ${to(110, hand[0] - 1)} ${to(101, 68)}`);
  /* the raised mitten has an edge, or it is gone before the moon */
  const thumb = k > 0.5 && `M${hand}L${hand[0] - 7} ${hand[1] - 3}`,
    edge = 1.9 * k;
  dot(g, '#a81d06', ...hand, 6.5 + edge);
  if (thumb) line(g, '#a81d06', 5 + 2 * edge, thumb);
  dot(g, CREAM, ...hand, 6.5);
  if (thumb) line(g, CREAM, 5, thumb);
  if (k < 0.3) {
    dot(g, '#e8a77e', 95, 62, 14);
    shape(g, CREAM, 'M84 62C84 80 92 90 104 90C112 86 114 74 111 64C104 70 95 69 90 60Z');
    dot(g, '#d97a55', 110, 62, 4);
    dot(g, INK, 103, 59, 2.4);
    shape(g, RED, 'M80 53C78 36 90 26 104 32C98 33 104 44 109 50Z');
    line(g, RED, 9, 'M88 38C78 34 70 38 66 48');
    line(g, CREAM, 9, 'M80 51L108 47');
    dot(g, CREAM, 65, 50, 7);
  } else {
    /* he turns to us: eyes and nose come from the side to the middle */
    const x = 95 + 8 * (1 - k);
    dot(g, '#e8a77e', 95, 60, 15);
    shape(g, CREAM, 'M79 60C79 82 87 92 95 92C103 92 111 82 111 60C108 67 102 68 95 67C88 68 82 67 79 60Z');
    dot(g, INK, x - 5.5, 58, 2.3);
    dot(g, INK, x + 5.5, 58, 2.3);
    dot(g, '#d97a55', x, 63.5, 3.8);
    line(g, '#c4552f', 2.4, `M${x - 4} 73Q${x} 77 ${x + 4} 73`);
    shape(g, RED, 'M80 50C80 34 88 25 99 27C107 29 110 40 110 50Z');
    line(g, RED, 9, 'M93 31C82 27 73 32 69 43');
    line(g, CREAM, 9, 'M80 49Q95 45 110 49');
    dot(g, CREAM, 67, 46, 7);
  }
  g.restore();
};

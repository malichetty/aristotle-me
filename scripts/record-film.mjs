// Records the homepage's film from its own 3D scene, in the five shots of src/home/film.js, into src/home/films,
// and photographs its end: the finished pictures (stills/end-*.webp) and the one people see when they share the link (share.jpg).
// Run it again after any change to the scene, the faces, the camera or the clock:
//   PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs node scripts/record-film.mjs [shot... or stills]
// Needs ffmpeg, a graphics card, sharp (comes with Astro), and Playwright with its Chromium (not one of this project's packages).
import image from 'sharp';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const PORT = 4399,
  want = process.argv.slice(2),
  /* not straight into the project: the dev server reloads the page for every new file */
  dir = await mkdtemp(join(tmpdir(), 'film-')),
  { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright'),
  url = `http://127.0.0.1:${PORT}/?film`;
if (
  await fetch(url).then(
    () => true,
    () => false,
  )
)
  throw new Error(`something already runs on port ${PORT}`);
const server = spawn('node_modules/.bin/astro', ['dev', '--port', PORT, '--host', '127.0.0.1'], {
  stdio: 'ignore',
});
/* the end gets more detail: its last picture stays until the live 3D is there */
const sharp = '648,734,b=1.8',
  /* whole pictures only at the start and where the end begins: smaller, and Skip and a replay jump there at once */
  jumps = 'keyint=648';
let browser;
try {
  for (let i = 0; ; i++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    if (i > 60) throw new Error('the dev server did not start');
    await new Promise((go) => setTimeout(go, 500));
  }
  browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const open = async (viewport) => {
    const page = await browser.newPage(viewport && { viewport });
    page.on('pageerror', (e) => console.error(e.message));
    await page.goto(url);
    await page.waitForFunction(() => window.film?.shots, null, { timeout: 90000 });
    return page;
  };
  const first = await open(),
    shots = await first.evaluate(() => window.film.shots);
  await first.close();
  await Promise.all(
    shots
      .filter((n) => !want.length || want.includes(n))
      .map(async (name) => {
        const page = await open(),
          size = await page.evaluate((n) => window.film.begin(n), name),
          out = (file, ...how) => [
            ...[
              '-map',
              '0:v',
              '-vf',
              'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1',
            ],
            /* colors named exactly, or Safari shows them paler than the page around them */
            ...['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1'],
            ...how,
            ...['-movflags', '+faststart', '-an', join(dir, `${file}.mp4`)],
          ],
          ff = spawn(
            'ffmpeg',
            [
              ...['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-'],
              ...out(
                name,
                '-c:v',
                'libx264',
                '-x264-params',
                `${jumps}:zones=${sharp}`,
                '-crf',
                '24.5',
                '-preset',
                'veryslow',
                '-profile:v',
                'high',
              ),
              ...out(
                `${name}-hevc`,
                '-c:v',
                'libx265',
                '-crf',
                '29',
                '-preset',
                'slower',
                '-tag:v',
                'hvc1',
                '-x265-params',
                `log-level=error:${jumps}:bframes=8:rc-lookahead=60:zones=${sharp}`,
              ),
            ],
            { stdio: ['pipe', 'inherit', 'inherit'] },
          );
        const saved = new Promise((go, fail) => {
          ff.on('error', fail);
          ff.on('close', (code, signal) =>
            code === 0 ? go() : fail(new Error(`${name}: ffmpeg stopped with ${code ?? signal}`)),
          );
        });
        saved.catch(() => {}); /* waited for below */
        ff.stdin.on('error', () => {});
        let png, first, last;
        while ((png = await page.evaluate(() => window.film.next()))) {
          last = Buffer.from(png.split(',')[1], 'base64');
          first ??= last;
          if (!ff.stdin.write(last))
            await Promise.race([once(ff.stdin, 'drain'), saved]);
        }
        ff.stdin.end();
        await saved;
        /* the first and last pictures by themselves: one stands there until the film plays, the other for who comes back from
           another page */
        for (const [k, picture] of Object.entries({ first, last }))
          await image(picture).webp({ quality: 84 }).toFile(join(dir, `${k}-${name}.webp`));
        console.log(name, size.join('x'));
      }),
  );
  if (!want.length || want.includes('stills')) {
    /* the screen, and the picture's size (index.astro says which screen gets which) */
    const ends = {
      wide: [1600, 900, 2000, 1125],
      mid: [1112, 834, 1557, 1168],
      tall: [834, 1112, 1168, 1557],
      phone: [390, 844, 936, 2026],
      short: [390, 664, 936, 1594],
    };
    for (const [name, [w, h, width, height]] of Object.entries(ends)) {
      const page = await open(),
        png = await page.evaluate((a) => window.film.end(...a), [w, h, width]);
      await image(Buffer.from(png.split(',')[1], 'base64'))
        .resize(width, height)
        .webp({ quality: 84 })
        .toFile(join(dir, `end-${name}.webp`));
      await page.close();
    }
    /* with the words, as the page has them */
    const page = await open({ width: 1200, height: 630 });
    await page.evaluate(() => {
      const png = window.film.end(1200, 630, 1200);
      document.documentElement.classList.add('was', 'me', 'rest');
      document.querySelector('.films').style.background = `url(${png}) 0 0 / 100% 100%`;
      for (const o of document.querySelectorAll('.stage, nav, .sound, .skip, .credits, astro-dev-toolbar')) o.style.visibility = 'hidden';
      return document.fonts.ready;
    });
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(dir, 'share.jpg'), type: 'jpeg', quality: 88 });
    await page.close();
  }
  await mkdir('src/home/films', { recursive: true });
  for (const f of await readdir(dir))
    await copyFile(join(dir, f), join('src/home', f.endsWith('.mp4') ? 'films' : 'stills', f));
} finally {
  await browser?.close();
  server.kill();
}

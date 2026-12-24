// The homepage's film and its links. While the film plays the links must not show: on a first visit, a refresh and a replay.
// Coming back from another page there is no film: he, his name and the links are there at once.
// PLAYWRIGHT=<path>/playwright/index.mjs node tasks/repro-home-links.mjs <address of the built or running site>
const { chromium, webkit } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const url = process.argv[2] ?? 'http://localhost:4321';
let bad = 0;
const say = (ok, ...what) => (console.log(ok ? 'ok  ' : 'BAD ', ...what), ok || bad++);
const links = (page) =>
  page.evaluate(() => ({
    end: document.documentElement.classList.contains('rest'),
    seen: [...document.querySelectorAll('nav a')].some((a) => +getComputedStyle(a).opacity > 0),
  }));
/* the links stay away until the last words, and come after them */
const film = async (page, what) => {
  let early = 0,
    i = 0;
  for (; i < 200; i++) {
    const { end, seen } = await links(page);
    if (end) break;
    if (seen) early++;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(2000);
  const { end, seen } = await links(page);
  say(!early && end && seen && i > 20, what, `| played: ${i > 20}, shown during the film ${early} times, there at the end: ${end && seen}`);
};
/* no film: the last words and the links, from the first look on */
const atOnce = async (page, what) => {
  await page.waitForLoadState();
  const looks = [];
  for (let i = 0; i < 8; i++) {
    looks.push(
      await page.evaluate(() => {
        const shown = (q) => [...document.querySelectorAll(q)].some((x) => +getComputedStyle(x).opacity > 0.9);
        return shown('nav a') && shown('h1 i') && !shown('.him i') && !document.querySelector('.film').src;
      }),
    );
    await page.waitForTimeout(100);
  }
  say(!looks.includes(false), what, `| there at once: ${looks.filter(Boolean).length} of ${looks.length} looks`);
};
const about = async (page) => {
  await page.goto(url + '/about/');
  await page.click('a[href="/"]');
  await page.waitForURL(url + '/');
  await page.waitForSelector('.film', { state: 'attached' });
};
await Promise.all(
  [chromium, webkit].map(async (browser) => {
    const b = await browser.launch({ args: browser == chromium ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
    const name = browser.name();
    const visitor = async () => {
      const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
      await page.route('**/api/**', (r) => r.abort());
      return page;
    };
    await Promise.all([
      (async () => {
        const page = await visitor();
        await page.goto(url);
        await film(page, `${name} first visit`);
        await page.click('.sound');
        await page.waitForFunction(() => !document.documentElement.classList.contains('rest'));
        await film(page, `${name} played again with the sound button`);
        await page.reload();
        await film(page, `${name} refresh`);
      })(),
      (async () => {
        const page = await visitor();
        await about(page);
        await film(page, `${name} first visit by way of About`);
        await about(page);
        await atOnce(page, `${name} back from About`);
        await page.click('.sound');
        await page.waitForFunction(() => !document.documentElement.classList.contains('rest'), null, { timeout: 5000 }).catch(() => {});
        await film(page, `${name} then played with the sound button`);
        await about(page);
        await page.waitForLoadState();
        await page.reload();
        await film(page, `${name} back from About, then refreshed`);
      })(),
    ]);
    await b.close();
  }),
);
process.exit(bad ? 1 : 0);

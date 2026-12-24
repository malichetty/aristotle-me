// While the homepage's film plays, its links must not show: after a refresh, on a replay, and coming back from another page.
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
  let early = 0;
  for (let i = 0; i < 200; i++) {
    const { end, seen } = await links(page);
    if (end) break;
    if (seen) early++;
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(2000);
  const { end, seen } = await links(page);
  say(!early && end && seen, what, `| shown during the film ${early} times, there at the end: ${end && seen}`);
};
await Promise.all(
  [chromium, webkit].map(async (browser) => {
    const b = await browser.launch({ args: browser == chromium ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
    const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await page.route('**/api/**', (r) => r.abort());
    const name = browser.name();
    await page.goto(url);
    await film(page, `${name} first visit`);
    await page.reload();
    await film(page, `${name} refresh`);
    await page.click('.sound');
    await page.waitForFunction(() => !document.documentElement.classList.contains('rest'));
    await film(page, `${name} played again with the sound button`);
    await page.goto(url + '/about/');
    await page.click('a[href="/"]');
    await page.waitForSelector('.film', { state: 'attached' });
    await film(page, `${name} back from About`);
    await b.close();
  }),
);
process.exit(bad ? 1 : 0);

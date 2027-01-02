// The year beside the copyright sign is the visitor's year on every page, however old the build is.
// PLAYWRIGHT=<path>/playwright/index.mjs node tasks/repro-footer-year.mjs <address of the built or running site>
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const url = process.argv[2] ?? 'http://localhost:4321';
const later = new Date().getFullYear() + 3;
let bad = 0;
const say = (ok, ...what) => (console.log(ok ? 'ok  ' : 'BAD ', ...what), ok || bad++);

const sitemap = await (await fetch(`${url}/sitemap-0.xml`)).text();
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);

const browser = await chromium.launch();
const page = await (await browser.newContext()).newPage();
await page.clock.setFixedTime(new Date(later, 5, 15));
const footer = async () => ((await page.locator('footer').allTextContents()).join(' ').match(/©\s*(\d{4})/) ?? [])[1];

let seen = 0;
for (const path of [...paths, '/no-such-page/']) {
  await page.goto(url + path, { waitUntil: 'domcontentloaded' });
  const year = await footer();
  if (!year) continue; // the homepage has no footer
  seen++;
  say(year === String(later), `${path}: ${year}, wanted ${later}`);
}
say(seen > 3, `${seen} pages with a footer`);

// From page to page without a reload
await page.goto(`${url}/about/`);
await page.evaluate(() => (window.same = true));
await page.locator('header a[href^="/blog"]').first().click();
await page.waitForURL('**/blog/**');
await page.waitForTimeout(1000);
say(await page.evaluate(() => window.same === true), 'About to Writing without a reload');
say((await footer()) === String(later), `after it: ${await footer()}, wanted ${later}`);

await browser.close();
process.exit(bad ? 1 : 0);

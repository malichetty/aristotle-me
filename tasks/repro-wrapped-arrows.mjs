// The arrows, dots and keys of the cards on Work Wrapped, also on a weak signal, before the last picture is in.
// "Copy the prompt" has to work then too.
// PLAYWRIGHT=<path>/playwright/index.mjs node tasks/repro-wrapped-arrows.mjs <address of the built or running site>
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const url = process.argv[2] ?? 'http://localhost:4321';
let bad = 0;
const say = (ok, ...what) => (console.log(ok ? 'ok  ' : 'BAD ', ...what), ok || bad++);

const at = (page) =>
  page.evaluate(() => {
    const row = document.getElementById('card-row');
    const dot = [...document.querySelectorAll('#card-dots button')].findIndex((b) => b.getAttribute('aria-current') === 'true');
    const off = row.children[dot].getBoundingClientRect().left - row.getBoundingClientRect().left;
    return `${Math.abs(off) < 1.5 ? dot : `between, dot ${dot}`}${getComputedStyle(row).scrollSnapType.startsWith('x') ? '' : ', no snapping'}`;
  });

const presses = [
  ['next, next, back', async (page, press) => { await press('#card-next'); await press('#card-next'); await press('#card-back'); }, '1'],
  ['three quick presses', async (page, press) => { for (let i = 0; i < 3; i++) await press('#card-next', 60); }, '3'],
  ['the last dot, then next', async (page, press) => { await press('#card-dots button:last-child'); await press('#card-next'); }, '4'],
  ['the right arrow key', async (page) => { await page.focus('#card-row'); await page.keyboard.press('ArrowRight'); }, '1'],
];

for (const [name, engine, phone] of [['webkit', webkit, 'iPhone 15 Pro'], ['chromium', chromium, 'Pixel 7']]) {
  const browser = await engine.launch();
  await Promise.all(
    [['normal', {}], ['weak signal', {}], ['motion off', { reducedMotion: 'reduce' }]].flatMap(([kind, options]) =>
      presses.map(async ([what, run, want]) => {
        const context = await browser.newContext({ ...devices[phone], ...options });
        const page = await context.newPage();
        await page.route('**/api/**', (route) => route.abort());
        let loaded = false;
        page.on('load', () => (loaded = true));
        if (kind === 'weak signal') await page.route('**/*aris-dashboards*', async (route) => { await new Promise((r) => setTimeout(r, 15000)); route.continue().catch(() => {}); });
        await page.goto(`${url}/work-wrapped/`, { waitUntil: kind === 'weak signal' ? 'domcontentloaded' : 'load' });
        await page.waitForTimeout(800);
        await run(page, async (button, wait = 900) => { await page.locator(button).tap({ force: true }); await page.waitForTimeout(wait); });
        await page.waitForTimeout(1200);
        const got = await at(page);
        say(got === want, `${name}, ${kind}: ${what}: card ${got}, wanted ${want}`);
        if (kind === 'weak signal') {
          const copy = page.locator('#copy-skill');
          await copy.tap();
          await page.waitForTimeout(300);
          const words = await copy.innerText();
          say(!loaded && words !== 'Copy the prompt', `${name}, ${kind}: the copy button says "${words}"${loaded ? ', but the page had loaded already' : ''}`);
        }
        await context.close();
      }),
    ),
  );
  await browser.close();
}
process.exit(bad ? 1 : 0);
